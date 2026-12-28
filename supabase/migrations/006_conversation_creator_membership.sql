-- Automatically add the creator to a conversation so RLS permits its initial read.
create or replace function public.add_conversation_creator()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.conversation_members(conversation_id,user_id)
  values(new.id,new.created_by)
  on conflict(conversation_id,user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists conversation_creator_membership on public.conversations;
create trigger conversation_creator_membership
after insert on public.conversations
for each row execute procedure public.add_conversation_creator();
