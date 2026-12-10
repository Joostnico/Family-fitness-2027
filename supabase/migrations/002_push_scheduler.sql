create schema if not exists vault;
create extension if not exists supabase_vault with schema vault;
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- A queued HTTP request carries a short-lived single-use ticket. Long-lived
-- VAPID and service-role credentials never enter pg_net or the cron command.
create table ff_private.push_tickets (
 id uuid primary key default gen_random_uuid(),
 expires timestamptz not null default now() + interval '2 minutes'
);
revoke all on ff_private.push_tickets from public, anon, authenticated;

create function ff_private.set_push_keys(material jsonb) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(604418731);
 if not exists(select from vault.secrets where name='ff_vapid_v1') then
  perform vault.create_secret(material::text,'ff_vapid_v1','Family Fitness Web Push');
 end if;
end $$;

create function public.ff_push_key() returns text
language sql stable security definer set search_path='' as $$
 select (decrypted_secret::jsonb)->>'publicKey'
 from vault.decrypted_secrets where name='ff_vapid_v1'
$$;

create function public.ff_redeem_dispatch(ticket uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare material jsonb;
begin
 delete from ff_private.push_tickets where id=ticket and expires>now();
 if not found then return null; end if;
 select decrypted_secret::jsonb into strict material from vault.decrypted_secrets where name='ff_vapid_v1';
 return material;
end $$;

create function ff_private.wake_push() returns void
language plpgsql security definer set search_path='' as $$
declare ticket uuid;
begin
 delete from ff_private.push_tickets where expires<=now();
 delete from ff_private.deliveries where attempts>=6 and due<now()-interval '7 days';
 if not exists(select from ff_private.deliveries where attempts<6 and due<=now())
    or exists(select from ff_private.push_tickets where expires>now()) then return; end if;
 insert into ff_private.push_tickets default values returning id into ticket;
 perform net.http_post(
  url:='https://brbfxreljirfovthxwqx.supabase.co/functions/v1/family-push',
  headers:=jsonb_build_object('content-type','application/json','x-ff-ticket',ticket),
  body:='{}'::jsonb,timeout_milliseconds:=55000
 );
end $$;

revoke all on function ff_private.set_push_keys(jsonb),ff_private.wake_push(),public.ff_push_key(),public.ff_redeem_dispatch(uuid)
 from public,anon,authenticated,service_role;
grant execute on function public.ff_push_key(),public.ff_redeem_dispatch(uuid) to service_role;
select cron.schedule('ff-deliver-family-push','* * * * *','select ff_private.wake_push()');
