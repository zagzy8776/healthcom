-- HealthCom messaging, notifications, roles and moderation.
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','moderator','health_expert')),
  created_at timestamptz not null default now(), primary key(user_id,role)
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('comment','message','mention','system','moderation')),
  title text not null, body text not null default '', link text,
  read_at timestamptz, created_at timestamptz not null default now()
);
create index if not exists notifications_user_created_idx on public.notifications(user_id,created_at desc);
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  title text,
  is_group boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key(conversation_id,user_id)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check(char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id,created_at);
create table if not exists public.expert_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null, credentials text not null, registration_number text,
  country text not null, evidence_url text,
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  reviewer_id uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references auth.users(id) on delete cascade,
  report_id uuid references public.reports(id) on delete set null,
  target_post_id uuid references public.posts(id) on delete set null,
  target_comment_id uuid references public.comments(id) on delete set null,
  action text not null check(action in ('hide','restore','remove','dismiss')),
  notes text, created_at timestamptz not null default now()
);
create or replace function public.is_conversation_member(cid uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.conversation_members where conversation_id=cid and user_id=auth.uid()); $$;
create or replace function public.has_healthcom_role(allowed text[])
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.user_roles where user_id=auth.uid() and role=any(allowed)); $$;

alter table public.user_roles enable row level security;
alter table public.notifications enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.expert_applications enable row level security;
alter table public.moderation_actions enable row level security;

create policy "Members can read own roles" on public.user_roles for select using(user_id=auth.uid());
create policy "Users read own notifications" on public.notifications for select using(user_id=auth.uid());
create policy "Users update own notifications" on public.notifications for update using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Members read their conversations" on public.conversations for select using(public.is_conversation_member(id));
create policy "Signed in users create conversations" on public.conversations for insert with check(auth.uid()=created_by);
create policy "Members read conversation members" on public.conversation_members for select using(public.is_conversation_member(conversation_id));
create policy "Conversation creator adds members" on public.conversation_members for insert with check(exists(select 1 from public.conversations c where c.id=conversation_id and c.created_by=auth.uid()) or (user_id=auth.uid() and public.is_conversation_member(conversation_id)));
create policy "Users leave conversations" on public.conversation_members for delete using(user_id=auth.uid());
create policy "Members read messages" on public.messages for select using(public.is_conversation_member(conversation_id));
create policy "Members send messages" on public.messages for insert with check(sender_id=auth.uid() and public.is_conversation_member(conversation_id));
create policy "Senders update own messages" on public.messages for update using(sender_id=auth.uid()) with check(sender_id=auth.uid());
create policy "Users submit expert applications" on public.expert_applications for insert with check(user_id=auth.uid());
create policy "Users read own expert applications" on public.expert_applications for select using(user_id=auth.uid() or public.has_healthcom_role(array['admin','moderator']));
create policy "Admins review expert applications" on public.expert_applications for update using(public.has_healthcom_role(array['admin'])) with check(public.has_healthcom_role(array['admin']));
create policy "Moderators read reports" on public.reports for select using(reporter_id=auth.uid() or public.has_healthcom_role(array['admin','moderator']));
create policy "Moderators update reports" on public.reports for update using(public.has_healthcom_role(array['admin','moderator'])) with check(public.has_healthcom_role(array['admin','moderator']));
create policy "Moderators manage content" on public.posts for update using(author_id=auth.uid() or public.has_healthcom_role(array['admin','moderator'])) with check(author_id=auth.uid() or public.has_healthcom_role(array['admin','moderator']));
create policy "Moderators manage comments" on public.comments for update using(author_id=auth.uid() or public.has_healthcom_role(array['admin','moderator'])) with check(author_id=auth.uid() or public.has_healthcom_role(array['admin','moderator']));
create policy "Moderators read moderation log" on public.moderation_actions for select using(public.has_healthcom_role(array['admin','moderator']));
create policy "Moderators create moderation log" on public.moderation_actions for insert with check(moderator_id=auth.uid() and public.has_healthcom_role(array['admin','moderator']));
create or replace function public.notify_new_comment()
returns trigger language plpgsql security definer set search_path=public
as $$
declare owner_id uuid;
begin
 select author_id into owner_id from public.posts where id=new.post_id;
 if owner_id is not null and owner_id<>new.author_id then
  insert into public.notifications(user_id,actor_id,kind,title,body,link)
  values(owner_id,new.author_id,'comment','New comment','Someone commented on your post.','post:'||new.post_id::text);
 end if;
 return new;
end;
$$;
drop trigger if exists comment_notification on public.comments;
create trigger comment_notification after insert on public.comments for each row execute procedure public.notify_new_comment();
create or replace function public.notify_new_message()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 insert into public.notifications(user_id,actor_id,kind,title,body,link)
 select user_id,new.sender_id,'message','New message','You received a message.','conversation:'||new.conversation_id::text
 from public.conversation_members where conversation_id=new.conversation_id and user_id<>new.sender_id;
 return new;
end;
$$;
drop trigger if exists message_notification on public.messages;
create trigger message_notification after insert on public.messages for each row execute procedure public.notify_new_message();
create or replace function public.touch_conversation()
returns trigger language plpgsql set search_path=public
as $$ begin update public.conversations set updated_at=now() where id=new.conversation_id; return new; end; $$;
drop trigger if exists message_touch_conversation on public.messages;
create trigger message_touch_conversation after insert on public.messages for each row execute procedure public.touch_conversation();
