-- Four private enrolment slots for the starting family. Only code digests are
-- committed. Login aliases are generated independently inside each database.
alter table public.ff_groups alter column owner_id drop not null;
alter table public.ff_groups add constraint ff_reserved_owner
 check(owner_id is not null or id='ec697d58-b912-43b5-9a7f-d49a631fdc79'::uuid);
insert into public.ff_groups(id,name,owner_id)
 values('ec697d58-b912-43b5-9a7f-d49a631fdc79','Familie',null);

create table ff_private.activation_slots (
 code_hash text primary key check(code_hash ~ '^[0-9a-f]{64}$'),
 login text unique not null default ('fit-'||substr(replace(gen_random_uuid()::text,'-',''),1,12)||'@familyfitness.invalid'),
 group_owner boolean not null,
 activated_at timestamptz,
 receipt text check(receipt ~ '^[0-9a-f]{64}$'),
 check((activated_at is null)=(receipt is null))
);
create unique index ff_single_reserved_owner on ff_private.activation_slots(group_owner) where group_owner;
insert into ff_private.activation_slots(code_hash,group_owner) values
 ('6ff84099ab721a29a2a45309b7bb8834ca7586d71051a8252ae396c0a7ff7884',true),
 ('85a39168fa1f34423eb44231f0a35e754bf557a30335407091bcd76c452cf154',false),
 ('50408149aff2ba771fc68c1b9a78d90f470e933c7c47ae28924c206270117219',false),
 ('350d91c19b3b2192594ffa2007dc4cedc9858acbe8190ae8ef381deab72e6444',false);

create table ff_private.activation_attempts (
 id uuid primary key default gen_random_uuid(),
 code_hash text references ff_private.activation_slots on delete cascade not null,
 receipt text not null check(receipt ~ '^[0-9a-f]{64}$'),
 display_name text not null check(length(trim(display_name)) between 1 and 50),
 expires timestamptz not null default now()+interval '10 minutes'
);
revoke all on ff_private.activation_slots, ff_private.activation_attempts from public,anon,authenticated,service_role;

create function public.ff_activation_begin(digest text, proof text, label text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare slot ff_private.activation_slots; ticket uuid;
begin
 select * into slot from ff_private.activation_slots where code_hash=digest for update;
 if not found then return null; end if;
 if slot.activated_at is not null then
  if slot.receipt=proof then return jsonb_build_object('login',slot.login); end if;
  return null;
 end if;
 delete from ff_private.activation_attempts where expires<=now();
 insert into ff_private.activation_attempts(code_hash,receipt,display_name) values(digest,proof,trim(label)) returning id into ticket;
 return jsonb_build_object('login',slot.login,'ticket',ticket);
end $$;

-- Supabase Auth Admin accepts an explicit UUID when creating a confirmed user.
-- Claiming that UUID and assigning the member take place in the same transaction
-- as Auth's password, identity and confirmation writes.
create function ff_private.activate_member() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 attempt ff_private.activation_attempts;
 slot ff_private.activation_slots;
 family constant uuid:='ec697d58-b912-43b5-9a7f-d49a631fdc79';
begin
 select * into strict attempt from ff_private.activation_attempts where id=new.id and expires>now();
 select * into strict slot from ff_private.activation_slots where code_hash=attempt.code_hash for update;
 if slot.activated_at is not null or lower(new.email)<>slot.login then raise exception 'Invalid enrolment'; end if;
 insert into public.ff_members(group_id,user_id,name) values(family,new.id,attempt.display_name);
 if slot.group_owner then update public.ff_groups set owner_id=new.id where id=family; end if;
 update ff_private.activation_slots set activated_at=now(),receipt=attempt.receipt where code_hash=slot.code_hash;
 delete from ff_private.activation_attempts where code_hash=slot.code_hash;
 return new;
end $$;
create trigger ff_activate_reserved_user after insert on auth.users for each row
 when (lower(new.email) like '%@familyfitness.invalid')
 execute function ff_private.activate_member();

create function public.ff_activation_receipt(digest text, proof text) returns text
language sql stable security definer set search_path='' as $$
 select login from ff_private.activation_slots where code_hash=digest and receipt=proof and activated_at is not null
$$;
revoke all on function ff_private.activate_member(),public.ff_activation_begin(text,text,text),public.ff_activation_receipt(text,text)
 from public,anon,authenticated,service_role;
grant execute on function public.ff_activation_begin(text,text,text),public.ff_activation_receipt(text,text) to service_role;
