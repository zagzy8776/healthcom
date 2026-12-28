-- HealthCom media storage and realtime subscriptions.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('healthcom-media','healthcom-media',true,5242880,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "HealthCom media is publicly readable" on storage.objects;
create policy "HealthCom media is publicly readable" on storage.objects for select
using(bucket_id='healthcom-media');
drop policy if exists "Members upload their own HealthCom media" on storage.objects;
create policy "Members upload their own HealthCom media" on storage.objects for insert to authenticated
with check(bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Members update their own HealthCom media" on storage.objects;
create policy "Members update their own HealthCom media" on storage.objects for update to authenticated
using(bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Members delete their own HealthCom media" on storage.objects;
create policy "Members delete their own HealthCom media" on storage.objects for delete to authenticated
using(bucket_id='healthcom-media' and (storage.foldername(name))[1]=auth.uid()::text);

do $$
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then
      alter publication supabase_realtime add table public.messages;
    end if;
    if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='notifications') then
      alter publication supabase_realtime add table public.notifications;
    end if;
  end if;
end $$;
