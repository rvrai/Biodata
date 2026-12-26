begin;
create or replace function public.current_user_role() returns public.user_role language sql stable security invoker set search_path='' as $function$ select coalesce((select role::public.user_role from public.user_roles where user_id = auth.uid()),'viewer'::public.user_role); $function$;
create or replace function public.can_edit_content() returns boolean language sql stable security invoker set search_path='' as $function$ select public.current_user_role() in ('super_admin','admin','editor'); $function$;
create or replace function public.is_admin_or_higher() returns boolean language sql stable security invoker set search_path='' as $function$ select public.current_user_role() in ('super_admin','admin'); $function$;
create or replace function public.is_super_admin() returns boolean language sql stable security invoker set search_path='' as $function$ select public.current_user_role() = 'super_admin'; $function$;
alter policy "Allow authenticated full access to certificates" on public.certificates to authenticated using (public.can_edit_content()) with check (public.can_edit_content());
commit;
