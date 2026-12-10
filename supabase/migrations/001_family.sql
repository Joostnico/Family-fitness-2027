create schema ff_private;
revoke all on schema ff_private from public, anon, authenticated;
grant usage on schema ff_private to authenticated;

create table public.ff_groups (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 60),
 owner_id uuid not null references auth.users, created_at timestamptz not null default now()
);
create table public.ff_members (
 group_id uuid references public.ff_groups on delete cascade, user_id uuid references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 1 and 50), joined_at timestamptz not null default now(),
 primary key(group_id,user_id)
);
create index ff_members_user on public.ff_members(user_id);
create table ff_private.invites (
 code uuid primary key default gen_random_uuid(), group_id uuid unique references public.ff_groups on delete cascade,
 expires timestamptz not null default now()+interval '7 days'
);
create function ff_private.member(g uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.ff_members where group_id=g and user_id=(select auth.uid()))
$$;
create function public.ff_new_group(group_name text, display_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare gid uuid;
begin
 insert into public.ff_groups(name,owner_id) values(trim(group_name),auth.uid()) returning id into gid;
 insert into public.ff_members values(gid,auth.uid(),trim(display_name),now());
 return gid;
end $$;
create function public.ff_invite(g uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare invitation uuid;
begin
 if not exists(select 1 from public.ff_groups where id=g and owner_id=auth.uid()) then raise exception 'Owner required'; end if;
 insert into ff_private.invites(group_id) values(g) on conflict(group_id) do update set code=gen_random_uuid(),expires=now()+interval '7 days' returning code into invitation;
 return invitation;
end $$;
create function public.ff_join(invitation uuid, display_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare gid uuid;
begin
 select group_id into strict gid from ff_private.invites where code=invitation and expires>now();
 insert into public.ff_members(group_id,user_id,name) values(gid,auth.uid(),trim(display_name)) on conflict do nothing;
 return gid;
end $$;
create table public.ff_days (
 group_id uuid not null, user_id uuid not null default auth.uid(), day date not null check(day>='2027-01-01'),
 level smallint not null check(level between 1 and 3), minutes smallint not null check(minutes between 0 and 180),
 kind text not null check(kind in ('training','rest','own')), zone text not null check(zone in ('Europe/Amsterdam','Australia/Sydney','Australia/Melbourne','Australia/Brisbane','Australia/Adelaide','Australia/Darwin','Australia/Perth','Australia/Hobart','Australia/Lord_Howe','Australia/Broken_Hill','Australia/Eucla','Australia/Lindeman')),
 created_at timestamptz not null default now(), primary key(group_id,user_id,day),
 foreign key(group_id,user_id) references public.ff_members on delete cascade,
 check(kind<>'rest' or minutes=0)
);
create table public.ff_posts (
 id uuid primary key default gen_random_uuid(), group_id uuid not null, user_id uuid not null default auth.uid(),
 body text not null check(length(trim(body)) between 1 and 1500), photo text, created_at timestamptz not null default now(),
 unique(id,group_id), foreign key(group_id,user_id) references public.ff_members on delete cascade,
 check(photo is null or (split_part(photo,'/',1)=group_id::text and split_part(photo,'/',2)=user_id::text and photo ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'))
);
create table public.ff_replies (
 id uuid primary key default gen_random_uuid(), group_id uuid not null, post_id uuid not null, user_id uuid not null default auth.uid(),
 body text not null check(length(trim(body)) between 1 and 500), created_at timestamptz not null default now(),
 foreign key(post_id,group_id) references public.ff_posts(id,group_id) on delete cascade,
 foreign key(group_id,user_id) references public.ff_members on delete cascade
);
create index ff_posts_group on public.ff_posts(group_id,created_at desc);
create index ff_replies_post on public.ff_replies(post_id);
do $$ declare t text;
begin
 foreach t in array array['ff_groups','ff_members','ff_days','ff_posts','ff_replies'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select on public.%I to authenticated',t);
  execute format('create policy family_read on public.%I for select to authenticated using (ff_private.member(%I))',t,case when t='ff_groups' then 'id' else 'group_id' end);
  execute format('alter publication supabase_realtime add table public.%I',t);
 end loop;
end $$;
grant insert(group_id,day,level,minutes,kind,zone) on public.ff_days to authenticated;
grant insert(group_id,body,photo,id) on public.ff_posts to authenticated;
grant insert(group_id,post_id,body,id) on public.ff_replies to authenticated;
create policy record_day on public.ff_days for insert to authenticated with check(ff_private.member(group_id) and user_id=auth.uid() and day<=(now() at time zone zone)::date);
create policy write_post on public.ff_posts for insert to authenticated with check(ff_private.member(group_id) and user_id=auth.uid());
create policy write_reply on public.ff_replies for insert to authenticated with check(ff_private.member(group_id) and user_id=auth.uid());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('ff-family','ff-family',false,2097152,array['image/jpeg']);
create policy ff_photo_read on storage.objects for select to authenticated using(bucket_id='ff-family' and exists(select 1 from public.ff_members m where m.user_id=auth.uid() and m.group_id::text=split_part(storage.objects.name,'/',1)));
create policy ff_photo_insert on storage.objects for insert to authenticated with check(bucket_id='ff-family' and split_part(name,'/',2)=auth.uid()::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$' and exists(select 1 from public.ff_members m where m.user_id=auth.uid() and m.group_id::text=split_part(storage.objects.name,'/',1)));
create policy ff_photo_remove on storage.objects for delete to authenticated using(bucket_id='ff-family' and split_part(name,'/',2)=auth.uid()::text);

create table public.ff_devices (
 endpoint text primary key check(length(endpoint)<2048 and endpoint ~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 p256dh text not null check(p256dh ~ '^[A-Za-z0-9_-]{87}$'), auth text not null check(auth ~ '^[A-Za-z0-9_-]{22}$'),
 lang text not null check(lang in ('nl','en'))
);
alter table public.ff_devices enable row level security;
revoke all on public.ff_devices from public,anon,authenticated;
grant select,delete on public.ff_devices to authenticated;
grant insert(endpoint,p256dh,auth,lang), update(p256dh,auth,lang) on public.ff_devices to authenticated;
create policy my_devices on public.ff_devices to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create table ff_private.deliveries (
 id bigint generated always as identity primary key, gid uuid not null references public.ff_groups on delete cascade,
 endpoint text not null references public.ff_devices on delete cascade, event_id uuid not null,
 attempts int not null default 0, due timestamptz not null default now()
);
create index ff_due on ff_private.deliveries(due);
create function ff_private.enqueue() returns trigger language plpgsql security definer set search_path='' as $$
declare event_id uuid := gen_random_uuid();
begin
 if new.day=(now() at time zone new.zone)::date then
 insert into ff_private.deliveries(gid,endpoint,event_id) select new.group_id,d.endpoint,event_id from public.ff_devices d join public.ff_members m on m.user_id=d.user_id and m.group_id=new.group_id where d.user_id<>new.user_id;
 end if;
 return new;
end $$;
create trigger ff_notify after insert on public.ff_days for each row execute function ff_private.enqueue();
create function public.ff_claim() returns table(id bigint,endpoint text,p256dh text,auth text,lang text,event_id uuid) language sql security definer set search_path='' as $$
 with picked as (select q.id from ff_private.deliveries q where q.due<=now() and q.attempts<6 order by q.id limit 50 for update skip locked),
 leased as (update ff_private.deliveries q set attempts=attempts+1,due=now()+interval '2 minutes'*power(2,q.attempts) from picked where q.id=picked.id returning q.*)
 select q.id,d.endpoint,d.p256dh,d.auth,d.lang,q.event_id from leased q join public.ff_devices d using(endpoint) join public.ff_members m on m.group_id=q.gid and m.user_id=d.user_id
$$;
create function public.ff_ack(job bigint, expired boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if expired then delete from public.ff_devices where endpoint=(select endpoint from ff_private.deliveries where id=job); end if;
 delete from ff_private.deliveries where id=job;
end $$;
revoke all on all functions in schema ff_private from public,anon,authenticated;
grant execute on function ff_private.member(uuid) to authenticated;
revoke all on function public.ff_claim(),public.ff_ack(bigint,boolean),public.ff_join(uuid,text),public.ff_invite(uuid),public.ff_new_group(text,text) from public,anon,authenticated;
grant execute on function public.ff_claim(),public.ff_ack(bigint,boolean) to service_role;
grant execute on function public.ff_join(uuid,text),public.ff_invite(uuid),public.ff_new_group(text,text) to authenticated;

