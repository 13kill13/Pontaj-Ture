create table public.pt_roles(
 user_id uuid primary key references auth.users on delete cascade,
 scope text not null check(scope in ('chat','ideas','requests','exchange'))
);
create table public.pt_posts(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 topic text not null check(topic in ('chat','ideas','requests','exchange')),
 alias text not null check(length(trim(alias)) between 1 and 32),
 body text not null check(length(trim(body)) between 1 and 650),
 created_at timestamptz not null default now()
);
create index pt_posts_feed on public.pt_posts(topic,created_at desc);
create index pt_posts_author on public.pt_posts(user_id);
create table public.pt_history(
 id bigint generated always as identity primary key,
 actor uuid, target text, action text not null, created_at timestamptz not null default now()
);
alter table public.pt_history enable row level security;
alter table public.pt_roles enable row level security;
alter table public.pt_posts enable row level security;
revoke all on public.pt_posts, public.pt_roles, public.pt_history from public, anon, authenticated;
grant select on public.pt_history to authenticated;
grant select,insert,update,delete on public.pt_roles to authenticated;
grant select,delete on public.pt_posts to authenticated;
grant insert(topic,alias,body) on public.pt_posts to authenticated;
create policy history_owner on public.pt_history for select to authenticated using ((select public.is_operative_admin()));
create policy roles_owner on public.pt_roles to authenticated using ((select public.is_operative_admin())) with check ((select public.is_operative_admin()));
create policy role_self on public.pt_roles for select to authenticated using(user_id=(select auth.uid()));
create policy feed_read on public.pt_posts for select to authenticated using ((select auth.uid()) is not null);
create policy feed_write on public.pt_posts for insert to authenticated with check(user_id=(select auth.uid()));
create policy feed_remove on public.pt_posts for delete to authenticated using(user_id=(select auth.uid()) or (select public.is_operative_admin()) or exists(select from public.pt_roles where user_id=(select auth.uid()) and scope=topic));
create function private.pt_record_change() returns trigger language plpgsql security definer set search_path='' as $$
declare
 a jsonb := to_jsonb(old);
 b jsonb := to_jsonb(new);
 r jsonb := coalesce(b,a);
 description text;
begin
 if tg_table_name='operative_access' then
   if tg_op='UPDATE' and (a->'status',a->'branch',a->'approved',a->'admin_note') is not distinct from (b->'status',b->'branch',b->'approved',b->'admin_note') then return null; end if;
   description:=concat('Acces ',a->>'status',' ',a->>'branch',' → ',b->>'status',' ',b->>'branch',case when a->'admin_note' is distinct from b->'admin_note' then ' · notă' else '' end);
 elsif tg_table_name='operative_codes' then
   description:=concat('Cod #',r->>'id',' · ',r->>'branch',' · activ ',r->>'active',' · utilizări ',r->>'uses_count');
 elsif tg_table_name='pt_roles' then
   description:=concat('Moderare ',a->>'scope',' → ',b->>'scope');
 else
   description:=concat('Ștergere mesaj ',r->>'topic',' · ',r->>'id');
 end if;
 insert into public.pt_history(actor,target,action) values(auth.uid(),coalesce(r->>'user_id',r->>'id'),description);
 return null;
end $$;
revoke execute on function private.pt_record_change() from public,anon,authenticated;
create trigger pt_access_log after insert or update or delete on public.operative_access for each row execute function private.pt_record_change();
create trigger pt_role_log after insert or update or delete on public.pt_roles for each row execute function private.pt_record_change();
create trigger pt_code_log after insert or update or delete on private.operative_codes for each row execute function private.pt_record_change();
create trigger pt_post_log after delete on public.pt_posts for each row execute function private.pt_record_change();
grant update(branch,admin_note) on public.operative_access to authenticated;
create policy pt_admin_edit on public.operative_access for update to authenticated using ((select public.is_operative_admin())) with check ((select public.is_operative_admin()));
