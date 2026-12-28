-- Policy fixes for administrator workflows and initial conversation membership.
create or replace function public.is_conversation_creator(cid uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.conversations where id=cid and created_by=auth.uid()); $$;

drop policy if exists "Conversation creator adds members" on public.conversation_members;
create policy "Conversation creator adds members" on public.conversation_members for insert
with check(public.is_conversation_creator(conversation_id));

drop policy if exists "Admins add verified roles" on public.user_roles;
create policy "Admins add verified roles" on public.user_roles for insert
with check(public.has_healthcom_role(array['admin']));
drop policy if exists "Admins remove roles" on public.user_roles;
create policy "Admins remove roles" on public.user_roles for delete
using(public.has_healthcom_role(array['admin']));
