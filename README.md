# HealthCom

HealthCom is a community platform for healthier living. It brings people together around food, hydration, fitness, mental wellness, sleep, general health and healthy ageing.

## Included
- Responsive React + Vite website with installable PWA shell.
- Worldwide, following and popular feeds; community directory and membership.
- Post creation, image attachments, helpful votes, comments, saved posts and search.
- Supabase email/password authentication and member profile editing.
- Private one-to-one messages and notification centre (requires Supabase Realtime).
- Member reporting, moderator review centre and health-expert applications.
- Row Level Security policies and database migrations.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your Supabase project URL and anon/publishable key.
4. Run `npm run dev` and open the local address shown by Vite.
5. Run `npm run build` to create the production bundle.

The interface can open in demo mode without Supabase, but shared accounts, server posts, comments, messages, moderation and uploads require a configured Supabase project.

## Supabase setup
Run these SQL files in order in the Supabase SQL Editor:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_messaging_notifications_moderation.sql`
3. `supabase/migrations/003_storage_realtime.sql`
4. `supabase/migrations/004_policy_fixes.sql`
5. `supabase/migrations/005_security_definer_touch.sql`
6. `supabase/migrations/006_conversation_creator_membership.sql`

Enable Email authentication. Enable Realtime for the `messages` and `notifications` tables if it is not already enabled.

After creating your first account, promote the platform owner to admin from the SQL Editor by replacing the UUID:
```sql
insert into public.user_roles(user_id, role)
values ('YOUR_AUTH_USER_UUID', 'admin')
on conflict do nothing;
```
Do not expose the Supabase service-role key in the website or commit it to GitHub. Only the public anon/publishable key belongs in the browser environment.

## Deployment
Deploy the Vite project to a static hosting provider such as Vercel or Netlify. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host's environment settings, then deploy the `main` branch. The included GitHub Actions workflow runs `npm install` and `npm run build`.

## Important scope
The website is mobile responsive and installable as a PWA. It is not yet a separately published native Android/iOS app. HealthCom is a peer-support and education community, not a medical service; it must not be used for diagnosis or emergencies. Expert badges are only assigned after administrator review.
