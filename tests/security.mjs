// Run with Node 22+ and @electric-sql/pglite@0.3.14 installed.
// PGLITE_MODULE can point to an existing installation (package name or file: URL).
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const migrationUrl = new URL('../supabase/migrations/001_family.sql', import.meta.url);

test('Family Fitness database policies and notification delivery', async (t) => {
  // Sydney is already on 11 May while Amsterdam is still on 10 May.
  t.mock.method(Date, 'now', () => Date.UTC(2027, 4, 10, 15, 0));
  const db = new PGlite();
  t.after(() => db.close());
  const owner = randomUUID();
  const relative = randomUUID();
  const stranger = randomUUID();

  // Model only Supabase's role names, auth.uid(), publication and storage catalog.
  // Use the application's actual migration, constraints, grants and policies below.
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    grant usage on schema auth to anon, authenticated, service_role;
    create publication supabase_realtime;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(bucket_id text references storage.buckets, name text, primary key(bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon, authenticated;
    grant select, insert, update, delete on storage.objects to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  `);
  await db.exec(await readFile(migrationUrl, 'utf8'));
  await db.exec(await readFile(new URL('../supabase/migrations/005_strength_log.sql',import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../supabase/migrations/006_december_kickoff.sql',import.meta.url), 'utf8'));
  await db.query('insert into auth.users values ($1), ($2), ($3)', [owner, relative, stranger]);

  async function asRole(role, user = '') {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
    if (role !== 'admin') {
      assert.ok(['anon', 'authenticated', 'service_role'].includes(role));
      await db.exec('set role ' + role);
    }
  }
  async function scalar(sql, params = []) {
    return Object.values((await db.query(sql, params)).rows[0])[0];
  }
  async function count(table) {
    return scalar('select count(*)::int from ' + table);
  }
  async function denied(sql, params = [], code = '42501') {
    await assert.rejects(() => db.query(sql, params), (error) => error.code === code);
  }
  const group = await (async () => {
    await asRole('authenticated', owner);
    return scalar("select public.ff_new_group('Walkers', 'Alice')");
  })();
  const photo = group + '/' + owner + '/' + randomUUID() + '.jpg';
  const post = randomUUID();
  const insertPhoto = "insert into storage.objects(bucket_id,name) values('ff-family',$1)";
  const insertDay = "insert into public.ff_days(group_id, day, level, minutes, kind, zone) values($1,$2,1,6,'training',$3)";
  const endpoint = (user) => 'https://fcm.googleapis.com/fcm/send/' + user;

  await t.test('invites are private, owner-issued, revocable by rotation and time-limited', async () => {
    await asRole('authenticated', owner);
    const oldCode = await scalar('select public.ff_invite($1)', [group]);
    const currentCode = await scalar('select public.ff_invite($1)', [group]);
    assert.notEqual(currentCode, oldCode);
    await asRole('anon');
    await denied('select public.ff_join($1,$2)', [currentCode, 'Anonymous']);
    await denied("select public.ff_new_group('x','y')");
    await asRole('authenticated', relative);
    await denied('select * from ff_private.invites');
    await denied('select public.ff_join($1,$2)', [oldCode, 'Bob'], 'P0002');
    assert.equal(await scalar('select public.ff_join($1,$2)', [currentCode, 'Bob']), group);
    assert.equal(await scalar('select public.ff_join($1,$2)', [currentCode, 'Bob']), group);
    assert.equal(await count('public.ff_members'), 2);
    await denied('select public.ff_invite($1)', [group], 'P0001');
    await asRole('admin');
    await db.query("update ff_private.invites set expires=now()-interval '1 second' where code=$1", [currentCode]);
    await asRole('authenticated', stranger);
    await denied('select public.ff_join($1,$2)', [currentCode, 'Cara'], 'P0002');
  });

  let otherGroup;
  await t.test('group membership gates dashboard, feed, replies and identity writes', async () => {
    await asRole('authenticated', owner);
    await db.query('insert into public.ff_posts(id,group_id,body,photo) values($1,$2,$3,$4)', [post, group, 'Morning walk', photo]);
    await denied('insert into public.ff_members(group_id,user_id,name) values($1,$2,$3)', [group, stranger, 'Cara']);
    await denied('insert into public.ff_posts(group_id,user_id,body) values($1,$2,$3)', [group, relative, 'impersonate']);
    await asRole('authenticated', relative);
    await db.query('insert into public.ff_replies(group_id,post_id,body) values($1,$2,$3)', [group, post, 'Great!']);
    assert.equal(await count('public.ff_groups'), 1);
    assert.equal(await count('public.ff_posts'), 1);
    assert.equal(await count('public.ff_replies'), 1);
    await denied('delete from public.ff_posts where id=$1', [post]);
    await asRole('authenticated', stranger);
    otherGroup = await scalar("select public.ff_new_group('Runners','Cara')");
    assert.deepEqual((await db.query('select id from public.ff_groups')).rows, [{ id: otherGroup }]);
    assert.equal(await count('public.ff_members'), 1);
    assert.equal(await count('public.ff_posts'), 0);
    assert.equal(await count('public.ff_replies'), 0);
    await denied('insert into public.ff_posts(group_id,body) values($1,$2)', [group, 'Outsider']);
    await denied('insert into public.ff_replies(group_id,post_id,body) values($1,$2,$3)', [otherGroup, post, 'Mismatched groups'], '23503');
    await asRole('anon');
    for (const table of ['ff_groups','ff_members','ff_days','ff_posts','ff_replies','ff_devices']) {
      await denied('select * from public.' + table);
    }
  });

  await t.test('private bucket permits group reads and permits uploads only in the member’s folder', async () => {
    await asRole('admin');
    const bucket = (await db.query("select public,file_size_limit,allowed_mime_types from storage.buckets where id='ff-family'")).rows[0];
    assert.equal(bucket.public, false);
    assert.equal(Number(bucket.file_size_limit), 2 * 1024 * 1024);
    assert.deepEqual(bucket.allowed_mime_types, ['image/jpeg']);
    await asRole('authenticated', owner);
    await db.query(insertPhoto, [photo]);
    await denied(insertPhoto, [photo.replace(owner, relative)]);
    await denied(insertPhoto, [photo.replace('.jpg', '.html')]);
    await denied(insertPhoto, [photo.replace(group, otherGroup)]);
    await asRole('authenticated', relative);
    assert.equal(await count('storage.objects'), 1);
    assert.equal((await db.query('delete from storage.objects where name=$1 returning name', [photo])).rows.length, 0);
    await asRole('authenticated', stranger);
    assert.equal(await count('storage.objects'), 0);
    await denied(insertPhoto, [photo.replace(owner, stranger)]);
    await asRole('anon');
    assert.equal(await count('storage.objects'), 0);
    await denied(insertPhoto, [photo]);
    await asRole('authenticated', owner);
    assert.equal((await db.query('delete from storage.objects where name=$1 returning name', [photo])).rows.length, 1);
  });

  await t.test('device subscriptions and worker APIs are isolated', async () => {
    for (const user of [owner, relative, stranger]) {
      await asRole('authenticated', user);
      assert.equal(await count('public.ff_devices'), 0);
      await db.query("insert into public.ff_devices(endpoint,p256dh,auth,lang) values($1,$2,$3,'nl')", [endpoint(user), 'A'.repeat(87), 'B'.repeat(22)]);
      assert.equal(await count('public.ff_devices'), 1);
      await denied('select * from public.ff_claim()');
      await denied('select public.ff_ack(1,true)');
      await denied('select * from ff_private.deliveries');
    }
    await asRole('anon');
    await denied('select * from public.ff_claim()');
    await denied('select public.ff_ack(1,false)');
  });

  await t.test('daily goals enforce membership, local dates and exactly one entry per person per day', async () => {
    await asRole('authenticated', stranger);
    await denied(insertDay, [group,'2027-05-10','Europe/Amsterdam']);
    await asRole('authenticated', owner);
    await denied(insertDay, [group,'2027-05-11','Europe/Amsterdam']);
    await db.query(insertDay, [group,'2027-05-11','Australia/Sydney']);
    await denied(insertDay, [group,'2027-05-11','Australia/Sydney'], '23505');
    await db.query(insertDay, [group,'2027-05-09','Europe/Amsterdam']);
    await asRole('authenticated', relative);
    assert.equal(await count('public.ff_days'), 2);
    await asRole('authenticated', stranger);
    assert.equal(await count('public.ff_days'), 0);
  });

  await t.test('current-day completion notifies only other group members, leases persist and expired devices are removed', async () => {
    await asRole('service_role');
    const first = (await db.query('select * from public.ff_claim()')).rows;
    assert.equal(first.length, 1);
    assert.equal(first[0].endpoint, endpoint(relative));
    assert.equal((await db.query('select * from public.ff_claim()')).rows.length, 0);
    await asRole('admin');
    await db.query("update ff_private.deliveries set due=now()-interval '1 second' where id=$1", [first[0].id]);
    await asRole('service_role');
    const retry = (await db.query('select * from public.ff_claim()')).rows;
    assert.equal(retry.length, 1);
    assert.equal(retry[0].event_id, first[0].event_id);
    await db.query('select public.ff_ack($1,false)', [retry[0].id]);
    await asRole('authenticated', relative);
    assert.equal(await count('public.ff_devices'), 1);
    await db.query(insertDay, [group,'2027-05-10','Europe/Amsterdam']);
    await asRole('service_role');
    const next = (await db.query('select * from public.ff_claim()')).rows;
    assert.equal(next.length, 1);
    assert.equal(next[0].endpoint, endpoint(owner));
    await db.query('select public.ff_ack($1,true)', [next[0].id]);
    await asRole('authenticated', owner);
    assert.equal(await count('public.ff_devices'), 0);
    await asRole('admin');
    assert.equal(await count('ff_private.deliveries'), 0);
    const tables = (await db.query("select tablename from pg_publication_tables where pubname='supabase_realtime' order by tablename")).rows;
    assert.deepEqual(tables.map(t => t.tablename), ['ff_days','ff_groups','ff_members','ff_posts','ff_replies']);
  });

  await t.test('December kickoff accepts dated check-ins from the first challenge day',async()=>{
    await asRole('authenticated',owner);
    const insert="insert into public.ff_days(group_id, day, level, minutes, kind, zone,exercise_key,effort_unit,effort) values($1,$2,1,1,'training','Europe/Amsterdam',$3,$4,$5)";
    await denied(insert,[group,'2026-12-09','lightWallSit','seconds',10],'23514');
    await db.query(insert,[group,'2026-12-10','lightWallSit','seconds',10]);
    await db.query(insert,[group,'2026-12-11','wallPushup','reps',5]);
  });

  await t.test('Strength measures are atomic with a check-in and retain group privacy',async()=>{
   const insert="insert into public.ff_days(group_id, day, level, minutes, kind, zone,exercise_key,effort_unit,effort) values($1,'2027-02-01',2,3,$2,'Europe/Amsterdam',$3,$4,$5)";
   await asRole('authenticated',owner);
   await denied(insert,[group,'training','row','reps',0],'23514');
   await denied(insert,[group,'own','row','reps',5],'23514');
   await denied(insert,[group,'training','row',null,7],'23514');
   await db.query(insert,[group,'training','row','reps',18]);
   assert.equal(await scalar("select effort from public.ff_days where day='2027-02-01'"),18);
   await asRole('authenticated',stranger);
   assert.equal(await scalar("select count(*)::int from public.ff_days where day='2027-02-01'"),0);
  });
});
