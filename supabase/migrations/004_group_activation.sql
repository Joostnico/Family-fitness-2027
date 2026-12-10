-- New participants can choose their own passwords without a mail provider.
alter table ff_private.activation_slots
 add column group_id uuid not null default 'ec697d58-b912-43b5-9a7f-d49a631fdc79' references public.ff_groups on delete cascade,
 add column valid_until timestamptz;
create function public.ff_add_activation(g uuid, digest text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.ff_groups where id=g and owner_id=auth.uid()) then raise exception 'Owner required'; end if;
 insert into ff_private.activation_slots(code_hash,group_owner,group_id,valid_until) values(digest,false,g,now()+interval '7 days');
end $$;
revoke all on function public.ff_add_activation(uuid,text) from public,anon,authenticated;
grant execute on function public.ff_add_activation(uuid,text) to authenticated;
create or replace function public.ff_activation_begin(digest text, proof text, label text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare slot ff_private.activation_slots; ticket uuid;
begin
 select * into slot from ff_private.activation_slots where code_hash=digest for update;
 if not found then return null; end if;
 if slot.activated_at is not null then
  if slot.receipt=proof then return jsonb_build_object('login',slot.login); end if;
  return null;
 end if;
 if slot.valid_until<=now() then return null; end if;
 delete from ff_private.activation_attempts where expires<=now();
 insert into ff_private.activation_attempts(code_hash,receipt,display_name) values(digest,proof,trim(label)) returning id into ticket;
 return jsonb_build_object('login',slot.login,'ticket',ticket);
end $$;
create or replace function ff_private.activate_member() returns trigger
language plpgsql security definer set search_path='' as $$
declare attempt ff_private.activation_attempts; slot ff_private.activation_slots;
begin
 select * into strict attempt from ff_private.activation_attempts where id=new.id and expires>now();
 select * into strict slot from ff_private.activation_slots where code_hash=attempt.code_hash for update;
 if slot.activated_at is not null or slot.valid_until<=now() or lower(new.email)<>slot.login then raise exception 'Invalid enrolment'; end if;
 insert into public.ff_members(group_id,user_id,name) values(slot.group_id,new.id,attempt.display_name);
 if slot.group_owner then update public.ff_groups set owner_id=new.id where id=slot.group_id; end if;
 update ff_private.activation_slots set activated_at=now(),receipt=attempt.receipt where code_hash=slot.code_hash;
 delete from ff_private.activation_attempts where code_hash=slot.code_hash;
 return new;
end $$;
