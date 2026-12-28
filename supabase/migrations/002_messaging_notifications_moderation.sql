-- HealthCom production foundation: messaging, notifications, expert review and moderation
-- Run after 001_initial_schema.sql in the Supabase SQL editor.

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','moderator','health_professional')),
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('comment','vote','follow','message','community')),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  body text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_inbox_idx on public.notifications(recipient_id,created_at desc);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id,user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);

create index if not exists messages_conversation_idx on public.messages(conversation_id,created_at);

create table if not exists public.expert_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  professional_name text not null,
  profession text not null,
  jurisdiction text not null,
  registration_number text not null,
  evidence_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewer_id uuid references auth.users(id),
  reviewer_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists expert_applications_status_idx on public.expert_applications(status,created_at);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references auth.users(id),
  target_user_id uuid references auth.users(id) on delete set null,
  post_id uuid references public.posts(id) on delete set null,
  comment_id uuid references public.comments(id) on delete set null,
  action text not null check (action in ('hide_post','remove_post','hide_comment','remove_comment','warn_user','suspend_user','restore_content')),
  reason text not null,
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;
alter table public.notifications enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.expert_applications enable row level security;
alter table public.moderation_actions enable row level security;

create policy "Users can read their own role" on public.user_roles for select using (auth.uid()=user_id);
create policy "Users read their notifications" on public.notifications for select using (auth.uid()=recipient_id);
create policy "Moderators review reports" on public.reports for select
using (public.has_healthcom_role(auth.uid(),array['admin','moderator']));
create policy "Moderators update reports" on public.reports for update
using (public.has_healthcom_role(auth.uid(),array['admin','moderator']))
with check (public.has_healthcom_role(auth.uid(),array['admin','moderator']));
create policy "Admins manage roles" on public.user_roles for all
using (public.has_healthcom_role(auth.uid(),array['admin']))
with check (public.has_healthcom_role(auth.uid(),array['admin']));
create policy "Admins and moderators review expert applications" on public.expert_applications for select
using (public.has_healthcom_role(auth.uid(),array['admin','moderator']));
create policy "Admins and moderators update expert applications" on public.expert_applications for update
using (public.has_healthcom_role(auth.uid(),array['admin','moderator']))
with check (public.has_healthcom_role(auth.uid(),array['admin','moderator']));
create policy "Moderators manage moderation actions" on public.moderation_actions for insert
with check (auth.uid()=moderator_id and public.has_healthcom_role(auth.uid(),array['admin','moderator']));
create policy "Admins and moderators read moderation actions" on public.moderation_actions for select
using (public.has_healthcom_role(auth.uid(),array['admin','moderator']));
create policy "Users update their notifications" on public.notifications for update using (auth.uid()=recipient_id) with check (auth.uid()=recipient_id);

create or replace function public.is_conversation_member(target_conversation uuid, target_user uuid)
returns boolean language sql stable security definer set search_path=public
as $ select exists(select 1 from public.conversation_members where conversation_id=target_conversation and user_id=target_user); $;

create or replace function public.has_healthcom_role(target_user uuid, allowed_roles text[])
returns boolean language sql stable security definer set search_path=public
as $ select exists(select 1 from public.user_roles where user_id=target_user and role=any(allowed_roles)); $;

create policy "Members can read conversations" on public.conversations for select
using (public.is_conversation_member(id,auth.uid()));
create policy "Authenticated users create conversations" on public.conversations for insert
with check (auth.uid()=created_by);
create policy "Members can read conversation membership" on public.conversation_members for select
using (public.is_conversation_member(conversation_id,auth.uid()));
create policy "Conversation creator adds members" on public.conversation_members for insert
with check (exists(select 1 from public.conversations c where c.id=conversation_id and c.created_by=auth.uid()) or user_id=auth.uid());
create policy "Members can leave conversations" on public.conversation_members for delete using (auth.uid()=user_id);
create policy "Members read messages" on public.messages for select
using (public.is_conversation_member(conversation_id,auth.uid()));
create policy "Members send messages" on public.messages for insert
with check (auth.uid()=sender_id and public.is_conversation_member(conversation_id,auth.uid()));

create policy "Users submit own expert application" on public.expert_applications for insert with check (auth.uid()=user_id);
create policy "Users read own expert application" on public.expert_applications for select using (auth.uid()=user_id);
create policy "Users can read their moderation history" on public.moderation_actions for select using (auth.uid()=target_user_id);

-- Private media bucket. The client can upload only into its own user-id folder.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('healthcom-media','healthcom-media',false,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Authenticated users upload their own media"
on storage.objects for insert to authenticated
with check (bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users read their own media"
on storage.objects for select to authenticated
using (bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users delete their own media"
on storage.objects for delete to authenticated
using (bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text);

-- A new comment creates an in-app notification for the post author.
create or replace function public.notify_post_author_on_comment()
returns trigger language plpgsql security definer set search_path=public
as $$
declare post_owner uuid;
begin
  select author_id into post_owner from public.posts where id=new.post_id;
  if post_owner is not null and post_owner <> new.author_id then
    insert into public.notifications(recipient_id,actor_id,kind,post_id,comment_id,body)
    values(post_owner,new.author_id,'comment',new.post_id,new.id,'Someone commented on your post.');
  end if;
  return new;
end;
$$;

drop trigger if exists comments_notify_post_author on public.comments;
create trigger comments_notify_post_author after insert on public.comments
for each row execute function public.notify_post_author_on_comment();

-- Keep conversation ordering current when a message is sent.
create or replace function public.touch_conversation_on_message()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  update public.conversations set last_message_at=new.created_at where id=new.conversation_id;
  return new;
end;
$$;

drop trigger if exists messages_touch_conversation on public.messages;
create trigger messages_touch_conversation after insert on public.messages
for each row execute function public.touch_conversation_on_message();

-- Security note: grant admin/moderator roles manually through a trusted SQL/admin process.
-- Never expose a service-role key in the browser. Review jurisdiction-specific privacy obligations before launch.
