create extension if not exists pg_cron;
create table public.pt_verification (
 user_id uuid primary key default auth.uid() references public.operative_access(user_id) on delete cascade,
 jpeg text not null check (length(jpeg) between 32 and 600000 and left(jpeg,4)='/9j/' and jpeg !~ '[^a-zA-Z0-9+/=]'),
 expires timestamptz not null default now()+interval '24 hours'
);
alter table public.pt_verification enable row level security;
revoke all on public.pt_verification from public,anon,authenticated;
grant insert(jpeg), select, delete on public.pt_verification to authenticated;
create policy verification_upload on public.pt_verification for insert to authenticated with check(
 user_id=(select auth.uid()) and exists(select from public.operative_access where user_id=(select auth.uid()) and status='pending' and not approved)
);
create policy verification_read on public.pt_verification for select to authenticated using(
 expires>now() and (user_id=(select auth.uid()) or (select public.is_operative_admin()))
 and exists(select from public.operative_access a where a.user_id=pt_verification.user_id and a.status='pending' and not a.approved)
);
create policy verification_remove on public.pt_verification for delete to authenticated using(user_id=(select auth.uid()) or (select public.is_operative_admin()));
create function private.pt_end_verification() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status<>'pending' or new.approved then
  delete from public.pt_verification where user_id=new.user_id;
 end if;
 return null;
end $$;
revoke execute on function private.pt_end_verification() from public,anon,authenticated;
create trigger pt_verification_cleanup after update of status,approved on public.operative_access for each row execute function private.pt_end_verification();
select cron.schedule('pt_verification_expiry','*/10 * * * *','delete from public.pt_verification where expires <= now()');
