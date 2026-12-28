-- Message timestamp trigger must bypass conversation RLS after a member sends a message.
create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path=public
as $$ begin update public.conversations set updated_at=now() where id=new.conversation_id; return new; end; $$;
