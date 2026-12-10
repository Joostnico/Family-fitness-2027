import { createECDH, createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const ref = 'brbfxreljirfovthxwqx';
const app = 'https://joostnico.github.io/Family-fitness-2027/';
const api = 'https://api.supabase.com/v1/projects/' + ref;
const edge = 'https://' + ref + '.supabase.co/functions/v1/family-push';
const token = process.env.SUPABASE_ACCESS_TOKEN;
const repo = new URL('../', import.meta.url);

async function management(label, path, method, data) {
  const headers = { Authorization: 'Bearer ' + token };
  let body = data;
  if (data !== undefined && !(data instanceof FormData)) {
    body = JSON.stringify(data);
    headers['Content-Type'] = 'application/json';
  }
  const result = await fetch(api + path, { method, headers, body, signal: AbortSignal.timeout(120000) });
  if (!result.ok) {
    // Error bodies can include bound parameters or project configuration.
    const requestId = result.headers.get('x-request-id');
    throw new Error(label + ': HTTP ' + result.status + (requestId ? ' (request ' + requestId + ')' : ''));
  }
  const text = await result.text();
  return text && result.headers.get('content-type')?.includes('json') ? JSON.parse(text) : null;
}

function sql(label, query, parameters) {
  return management(label, '/database/query', 'POST', { query, ...(parameters ? { parameters } : {}) });
}

async function migrate() {
  const dir = new URL('supabase/migrations/', repo);
  for (const name of (await readdir(dir)).filter(n => /^\d{3}_[a-z_]+\.sql$/.test(n)).sort()) {
    const source = (await readFile(new URL(name, dir), 'utf8')).replaceAll('\r\n', '\n');
    if (source.includes('$ff_migration$') || source.includes('$ff_release$')) throw new Error('Reserved migration delimiter');
    const hash = createHash('sha256').update(source).digest('hex');
    await sql('Database migration ' + name, `do $ff_release$
      declare existing text;
      begin
        perform pg_advisory_xact_lock(604418730);
        create schema if not exists ff_release;
        revoke all on schema ff_release from public,anon,authenticated;
        create table if not exists ff_release.versions (name text primary key, digest text not null, applied_at timestamptz not null default now());
        revoke all on ff_release.versions from public,anon,authenticated;
        select digest into existing from ff_release.versions where name='${name}';
        if existing is null then
          execute $ff_migration$${source}$ff_migration$;
          insert into ff_release.versions(name,digest) values('${name}','${hash}');
        elsif existing <> '${hash}' then
          raise exception 'Previously applied migration has changed. Add a new migration.';
        end if;
      end $ff_release$`);
    console.log('Database migration ready:', name);
  }
}

async function preparePush() {
  const ecdh = createECDH('prime256v1');
  const publicKey = ecdh.generateKeys().toString('base64url');
  const raw = ecdh.getPrivateKey();
  const scalar = Buffer.alloc(32);
  raw.copy(scalar, 32 - raw.length);
  const privateKey = scalar.toString('base64url');
  // The SQL function retains existing keys, including after an interrupted release.
  await sql('Initialise encrypted Web Push keys', 'select ff_private.set_push_keys($1::jsonb)', [JSON.stringify({ publicKey, privateKey })]);
}

async function deployEdge(slug) {
  const form = new FormData();
  form.append('metadata', JSON.stringify({ name: slug, entrypoint_path: 'index.ts', verify_jwt: false }));
  form.append('file', new Blob([await readFile(new URL('supabase/functions/' + slug + '/index.ts', repo))], { type: 'application/typescript' }), 'index.ts');
  await management('Deploy ' + slug, '/functions/deploy?slug=' + slug, 'POST', form);
}

async function configureAuth() {
  const config = await management('Read authentication settings', '/config/auth', 'GET');
  const allowed = (config.uri_allow_list ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const changes = {};
  if (!allowed.includes(app)) changes.uri_allow_list = [...allowed, app].join(',');
  if (!config.site_url || /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(config.site_url)) changes.site_url = app;
  if (Object.keys(changes).length) await management('Save app confirmation redirect', '/config/auth', 'PATCH', changes);
  const check = await management('Verify app confirmation redirect', '/config/auth', 'GET');
  if (check.site_url !== app && !(check.uri_allow_list || '').split(',').some(s => s.trim() === app)) {
    throw new Error('The app confirmation redirect is missing');
  }
  if (!check.smtp_host && !check.mailer_autoconfirm) console.log('The four private activation links work independently of email. For additional email accounts, verify external mail delivery or provision confirmed accounts in Authentication > Users.');
}

async function verify() {
  const [check] = await sql('Verify database access and delivery configuration', `
    select
     (select count(*)=6 and bool_and(c.relrowsecurity and not has_table_privilege('anon',c.oid,'select'))
      from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public' and c.relname in ('ff_groups','ff_members','ff_days','ff_posts','ff_replies','ff_devices')) as tables,
     (select count(*)=5 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename in ('ff_groups','ff_members','ff_days','ff_posts','ff_replies')) as realtime,
     exists(select from storage.buckets where id='ff-family' and not public and file_size_limit=2097152 and allowed_mime_types=array['image/jpeg']) as bucket,
     (select count(*)=3 from pg_policies where schemaname='storage' and tablename='objects' and policyname in ('ff_photo_read','ff_photo_insert','ff_photo_remove')) as photos,
     not has_function_privilege('authenticated','public.ff_claim()','execute') and
     not has_function_privilege('anon','public.ff_new_group(text,text)','execute') and
     not has_function_privilege('authenticated','public.ff_redeem_dispatch(uuid)','execute') and
     not has_function_privilege('anon','public.ff_redeem_dispatch(uuid)','execute') and
     has_function_privilege('service_role','public.ff_claim()','execute') as privileges,
     (select count(*)=4 and count(*) filter(where group_owner)=1 from ff_private.activation_slots where valid_until is null)
      and not has_table_privilege('authenticated','ff_private.activation_slots','select')
      and not has_function_privilege('authenticated','public.ff_activation_begin(text,text,text)','execute')
      and not has_function_privilege('anon','public.ff_activation_receipt(text,text)','execute')
      and exists(select from pg_trigger where tgrelid='auth.users'::regclass and tgname='ff_activate_reserved_user' and tgenabled='O') as activations,
     (select count(*)=1 from cron.job where jobname='ff-deliver-family-push' and active) as scheduler`);
  if (!check || !Object.values(check).every(value => value === true)) throw new Error('Failed database checks: ' + Object.entries(check || {}).filter(([,v]) => v !== true).map(([k]) => k).join(', '));
  console.log('Verified database tables, Realtime publication, private bucket, photo policies, role restrictions and active scheduler.');
  for (let attempt=0; attempt<12; attempt++) {
    const r = await fetch(edge, { signal: AbortSignal.timeout(15000) });
    if (r.ok && /^[A-Za-z0-9_-]{87}$/.test((await r.json()).publicKey || '')) {
      const rejected = await fetch(edge, { method: 'POST', signal: AbortSignal.timeout(15000) });
      if (rejected.status !== 401) throw new Error('Push dispatch authentication check failed');
      const activation = await fetch(edge.replace(/family-push$/, 'family-activate'), {
        method:'POST', headers:{'Content-Type':'application/json'}, body:'{}', signal:AbortSignal.timeout(15000),
      });
      if (activation.status === 400 && (await activation.json()).error === 'input') {
        console.log('Verified public Web Push configuration, dispatch authentication and activation input checks.');
        return;
      }
    }
    await delay(3500);
  }
  throw new Error('Edge services did not pass readiness checks');
}

try {
  if (!token) throw new Error('Add the SUPABASE_ACCESS_TOKEN repository Actions secret, then rerun the workflow.');
  await migrate();
  await preparePush();
  await deployEdge('family-push');
  await deployEdge('family-activate');
  await configureAuth();
  await verify();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
