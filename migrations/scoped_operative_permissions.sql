-- Drepturi cumulative. Contul principal rămâne exclusiv în private.operative_admins.
create table private.pt_permissions (
 user_id uuid primary key references auth.users(id) on delete cascade,
 roles text[] not null default '{}',
 branches text[] not null default '{*}',
 menus text[] not null default '{*}',
 categories text[] not null default '{*}',
 check (roles <@ array['coadmin','approve','audit','chat','ideas','requests','exchange']),
 check (branches <@ array['*','igpf','op','rutiera','igjr','igsu','anp','general']),
 check (menus <@ array['*','leg','proc','pv','verify']),
 check (categories <@ array['*','rutier','op','frontiera','silvic','isu','procedura','altele','penal'])
);
alter table private.pt_permissions enable row level security;
revoke all on private.pt_permissions from public, anon, authenticated;

create function private.pt_guard_owner() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from private.operative_admins where user_id=old.user_id) then
   if tg_op='DELETE' then raise exception 'Administrator protejat'; end if;
   if (old.status,old.approved,old.branch,old.user_id) is distinct from (new.status,new.approved,new.branch,new.user_id)
     then raise exception 'Administrator protejat'; end if;
 end if;
 if tg_op='DELETE' then return old; end if;
 if auth.uid()=old.user_id and old.status='rejected' and new.approved then raise exception 'Reaprobarea necesită verificare'; end if;
 if old.approved and not new.approved then
   update private.pt_permissions set roles='{}' where user_id=old.user_id and cardinality(roles)>0;
 end if;
 return new;
end $$;
revoke all on function private.pt_guard_owner() from public,anon,authenticated;
create trigger pt_owner_access before update or delete on public.operative_access for each row execute function private.pt_guard_owner();

create function private.pt_rights() returns jsonb language sql stable security definer set search_path='' as $$
 select case when public.is_operative_admin() then
   '{"owner":true,"roles":[],"branches":["*"],"menus":["*"],"categories":["*"]}'::jsonb
 else coalesce((select to_jsonb(p)-'user_id' from private.pt_permissions p join public.operative_access a using(user_id)
  where p.user_id=auth.uid() and a.approved and a.status='approved'),
  '{"owner":false,"roles":[],"branches":["*"],"menus":["*"],"categories":["*"]}'::jsonb) end
$$;

-- Se citesc și se modifică numai drepturile altui cont, numai de către titular.
create function private.pt_set_permissions(p_user_id uuid,p_values jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare prev jsonb; result jsonb; v private.pt_permissions;
begin
 if public.is_operative_admin() is not true then raise exception 'Acces refuzat'; end if;
 if exists(select from private.operative_admins where user_id=p_user_id) then
   if p_values is null then return '{"owner":true}'::jsonb; end if;
   raise exception 'Administrator protejat';
 end if;
 perform 1 from public.operative_access where user_id=p_user_id for update;
 if not found then raise exception 'Cont necunoscut'; end if;
 select to_jsonb(p)-'user_id' into prev from private.pt_permissions p where user_id=p_user_id;
 prev:=coalesce(prev,'{"roles":[],"branches":["*"],"menus":["*"],"categories":["*"]}'::jsonb);
 if p_values is null then return prev; end if;
 v:=jsonb_populate_record(null::private.pt_permissions,p_values-'user_id');
 insert into private.pt_permissions(user_id,roles,branches,menus,categories)
 values(p_user_id,v.roles,v.branches,v.menus,v.categories)
 on conflict(user_id) do update set roles=excluded.roles,branches=excluded.branches,menus=excluded.menus,categories=excluded.categories;
 select to_jsonb(p)-'user_id' into result from private.pt_permissions p where user_id=p_user_id;
 if prev is distinct from result then
   insert into public.pt_history(actor,target,action) values(auth.uid(),p_user_id::text,'Drepturi '||prev::text||' → '||result::text);
 end if;
 return result;
end $$;

-- Moderatorul vede doar cereri în așteptare din aria sa, fără mesaje private sau date de contact.
create function private.pt_pending(p_user_id uuid,p_approve boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); actor private.pt_permissions; candidate public.operative_access;
begin
 select p.* into actor from private.pt_permissions p join public.operative_access a using(user_id)
 where p.user_id=uid and a.approved and a.status='approved' and p.roles && array['coadmin','approve']
 for share of p,a;
 if not found then raise exception 'Acces refuzat'; end if;
 if p_user_id is not null then
   select a.* into candidate from public.operative_access a
   where a.user_id=p_user_id and a.user_id<>uid and not a.approved and a.status='pending'
     and a.branch=any(array['igpf','op','rutiera','igjr','igsu','anp','general'])
     and ('*'=any(actor.branches) or a.branch=any(actor.branches))
     and not exists(select from private.operative_admins where user_id=a.user_id)
   for update;
   if not found or p_approve is null or exists(select from private.pt_permissions where user_id=p_user_id)
     or exists(select from public.pt_roles where user_id=p_user_id) then raise exception 'Cerere indisponibilă'; end if;
   if p_approve then
     insert into private.pt_permissions(user_id,branches,menus,categories)
     values(p_user_id,array[candidate.branch],actor.menus,actor.categories);
   end if;
   update public.operative_access set approved=p_approve,status=case when p_approve then 'approved' else 'rejected' end,
    approved_by=case when p_approve then uid::text end, updated_at=now(),unread_admin=0,unread_user=unread_user+1 where user_id=p_user_id;
   insert into public.operative_messages(request_user_id,sender_user_id,sender_role,body)
   values(p_user_id,uid,'admin',case when p_approve then 'Cerere aprobată pentru structura solicitată.' else 'Cerere respinsă. Contactează administratorul pentru clarificări.' end);
 end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.user_id,'name',a.full_name,'unit',a.unit,'branch',a.branch) order by a.created_at)
  from public.operative_access a where not a.approved and a.status='pending' and a.user_id<>uid
    and ('*'=any(actor.branches) or a.branch=any(actor.branches))
    and a.branch=any(array['igpf','op','rutiera','igjr','igsu','anp','general'])
    and not exists(select from private.operative_admins where user_id=a.user_id)
    and not exists(select from private.pt_permissions where user_id=a.user_id)
    and not exists(select from public.pt_roles where user_id=a.user_id)), '[]'::jsonb);
end $$;

create function public.pt_rights() returns jsonb language sql stable security invoker set search_path='' return private.pt_rights();
create function public.pt_set_permissions(p_user_id uuid,p_values jsonb) returns jsonb language sql security invoker set search_path='' return private.pt_set_permissions(p_user_id,p_values);
create function public.pt_pending(p_user_id uuid,p_approve boolean) returns jsonb language sql security invoker set search_path='' return private.pt_pending(p_user_id,p_approve);
revoke all on function private.pt_rights(),private.pt_set_permissions(uuid,jsonb),private.pt_pending(uuid,boolean),public.pt_rights(),public.pt_set_permissions(uuid,jsonb),public.pt_pending(uuid,boolean) from public,anon,authenticated;
grant execute on function private.pt_rights(),private.pt_set_permissions(uuid,jsonb),private.pt_pending(uuid,boolean),public.pt_rights(),public.pt_set_permissions(uuid,jsonb),public.pt_pending(uuid,boolean) to authenticated;
-- Vechiul selector cu un singur rol nu mai poate acorda drepturi.
revoke insert,update,delete on public.pt_roles from authenticated;
alter policy history_owner on public.pt_history using ((select public.is_operative_admin()) or (select private.pt_rights()->'roles' ?| array['coadmin','audit']));
alter policy feed_remove on public.pt_posts using (
 user_id=(select auth.uid()) or (select public.is_operative_admin()) or
 exists(select from public.pt_roles where user_id=(select auth.uid()) and scope=topic) or
 (select private.pt_rights()->'roles') ?| array['coadmin',topic]
);
