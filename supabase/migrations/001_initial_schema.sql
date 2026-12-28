-- HealthCom core schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  bio text check (char_length(bio) <= 280),
  country_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.communities (
  id text primary key, name text not null unique, description text not null default '',
  icon text not null default '🌿', created_at timestamptz not null default now()
);
insert into public.communities (id,name,description,icon) values
('healthy-food','Healthy Food','Recipes, nutrition and everyday food choices.','🥗'),
('water','Water & Hydration','Hydration, drinking water and water quality.','💧'),
('fitness','Fitness & Exercise','Movement, training and active living.','🏃'),
('mental-wellness','Mental Wellness','Emotional wellbeing, stress and support.','🧠'),
('sleep','Sleep & Recovery','Rest, routines and better sleep habits.','🌙'),
('general-health','General Health','Health education and healthy living.','❤️'),
('skin-care','Skin & Personal Care','Skin health and evidence-informed care.','✨'),
('healthy-ageing','Healthy Ageing','Healthy habits through every life stage.','🌿')
on conflict (id) do nothing;

create table if not exists public.community_members (
  community_id text not null references public.communities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','moderator','owner')),
  joined_at timestamptz not null default now(), primary key (community_id,user_id)
);
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  community_id text not null references public.communities(id),
  title text not null check (char_length(title) between 4 and 180),
  body text not null check (char_length(body) between 1 and 10000),
  image_url text, status text not null default 'published' check (status in ('published','hidden','removed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  status text not null default 'published' check (status in ('published','hidden','removed')),
  created_at timestamptz not null default now()
);
create table if not exists public.post_votes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  value smallint not null default 1 check (value in (-1,1)),
  created_at timestamptz not null default now(), primary key (post_id,user_id)
);
create table if not exists public.post_saves (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (post_id,user_id)
);
create table if not exists public.user_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  followed_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (follower_id,followed_id),
  check (follower_id <> followed_id)
);
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(), check (post_id is not null or comment_id is not null)
);

create index if not exists posts_created_idx on public.posts(created_at desc) where status='published';
create index if not exists posts_community_created_idx on public.posts(community_id,created_at desc) where status='published';
create index if not exists comments_post_created_idx on public.comments(post_id,created_at);
create index if not exists reports_status_idx on public.reports(status,created_at);

alter table public.profiles enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_votes enable row level security;
alter table public.post_saves enable row level security;
alter table public.user_follows enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Profiles are visible to everyone" on public.profiles;
create policy "Profiles are visible to everyone" on public.profiles for select using (true);
drop policy if exists "Users create own profile" on public.profiles;
create policy "Users create own profile" on public.profiles for insert with check (auth.uid()=id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);
drop policy if exists "Communities are public" on public.communities;
create policy "Communities are public" on public.communities for select using (true);
drop policy if exists "Memberships are visible" on public.community_members;
create policy "Memberships are visible" on public.community_members for select using (true);
drop policy if exists "Users join communities" on public.community_members;
create policy "Users join communities" on public.community_members for insert with check (auth.uid()=user_id and role='member');
drop policy if exists "Users leave own memberships" on public.community_members;
create policy "Users leave own memberships" on public.community_members for delete using (auth.uid()=user_id);
drop policy if exists "Published posts are public" on public.posts;
create policy "Published posts are public" on public.posts for select using (status='published' or auth.uid()=author_id);
drop policy if exists "Signed-in users create posts" on public.posts;
create policy "Signed-in users create posts" on public.posts for insert with check (auth.uid()=author_id);
drop policy if exists "Authors update own posts" on public.posts;
create policy "Authors update own posts" on public.posts for update using (auth.uid()=author_id) with check (auth.uid()=author_id);
drop policy if exists "Authors delete own posts" on public.posts;
create policy "Authors delete own posts" on public.posts for delete using (auth.uid()=author_id);
drop policy if exists "Published comments are public" on public.comments;
create policy "Published comments are public" on public.comments for select using (status='published' or auth.uid()=author_id);
drop policy if exists "Signed-in users comment" on public.comments;
create policy "Signed-in users comment" on public.comments for insert with check (auth.uid()=author_id);
drop policy if exists "Authors update own comments" on public.comments;
create policy "Authors update own comments" on public.comments for update using (auth.uid()=author_id) with check (auth.uid()=author_id);
drop policy if exists "Authors delete own comments" on public.comments;
create policy "Authors delete own comments" on public.comments for delete using (auth.uid()=author_id);
drop policy if exists "Votes are visible" on public.post_votes;
create policy "Votes are visible" on public.post_votes for select using (true);
drop policy if exists "Users vote as themselves" on public.post_votes;
create policy "Users vote as themselves" on public.post_votes for insert with check (auth.uid()=user_id);
drop policy if exists "Users remove own votes" on public.post_votes;
create policy "Users remove own votes" on public.post_votes for delete using (auth.uid()=user_id);
drop policy if exists "Users see own saved posts" on public.post_saves;
create policy "Users see own saved posts" on public.post_saves for select using (auth.uid()=user_id);
drop policy if exists "Users save own posts" on public.post_saves;
create policy "Users save own posts" on public.post_saves for insert with check (auth.uid()=user_id);
drop policy if exists "Users unsave own posts" on public.post_saves;
create policy "Users unsave own posts" on public.post_saves for delete using (auth.uid()=user_id);
drop policy if exists "Follows are public" on public.user_follows;
create policy "Follows are public" on public.user_follows for select using (true);
drop policy if exists "Users follow as themselves" on public.user_follows;
create policy "Users follow as themselves" on public.user_follows for insert with check (auth.uid()=follower_id);
drop policy if exists "Users unfollow as themselves" on public.user_follows;
create policy "Users unfollow as themselves" on public.user_follows for delete using (auth.uid()=follower_id);
drop policy if exists "Users create reports" on public.reports;
create policy "Users create reports" on public.reports for insert with check (auth.uid()=reporter_id);
drop policy if exists "Users see own reports" on public.reports;
create policy "Users see own reports" on public.reports for select using (auth.uid()=reporter_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
