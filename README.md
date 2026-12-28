# HealthCom

**Your Health. Your Community.**

HealthCom is a worldwide social community for conversations about healthy food, water and hydration, fitness, mental wellness, sleep and everyday health education. The product combines topic-based communities and voting with a familiar social feed.

## Current build

- Responsive React + Vite web application.
- Worldwide, Following and Popular feed views.
- Community directory with join/leave interactions.
- Post composer and browser-local demo feed.
- Helpful votes, saved posts and search.
- Optional Supabase Auth integration.
- Initial PostgreSQL schema with row-level security policies.
- Mobile navigation and responsive layouts.

> The UI runs in demo mode without a backend. Demo posts and interactions are stored in the current browser's local storage. Real multi-user features require Supabase configuration and both SQL migrations below. The PWA can be installed from a supported browser; native iOS/Android apps are not included yet.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Enable real accounts and shared posts

1. Create a project at [Supabase](https://supabase.com/).
2. In Supabase Project Settings → API, copy the project URL and anon/public key.
3. Copy `.env.example` to `.env` and set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

4. In the Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`, then `supabase/migrations/002_messaging_notifications_moderation.sql`.
5. In Supabase Authentication settings, configure your site URL and allowed redirect URLs.
6. Restart the Vite dev server.

Never put a Supabase service-role key or other server secret in a `VITE_*` variable. The browser app must only use the anon/public key with RLS enabled.

## Build

```bash
npm run build
npm run preview
```

## Project structure

```
healthcom/
├── index.html
├── src/
│   ├── main.jsx
│   ├── styles.css
│   └── supabase.js
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── .env.example
├── .gitignore
└── package.json
```

## Product principles

- Free to join and use.
- Worldwide feed as the default home experience.
- Respectful, accessible and mobile-first.
- Clear distinction between personal experience and medical advice.
- No diagnosis or treatment recommendations from unverified community posts.
- Protect personal information and health-related data.

## Roadmap

- [x] Responsive community-feed foundation
- [x] Community discovery and membership UI
- [x] Post creation, voting, saves and search in demo mode
- [x] Supabase client configuration and initial RLS schema
- [x] Supabase-backed feed, comments, votes, saves and community membership
- [x] Database foundation for private messages and notifications
- [x] Database foundation for expert applications and moderation
- [x] Private image storage bucket and owner-folder policies
- [x] Installable PWA manifest and app-shell service worker
- [x] GitHub Actions production-build workflow
- [ ] Finish messaging and notification user interfaces
- [ ] Profile editing, follow graph UI and health-professional verification flow
- [ ] Admin moderation dashboard and content reporting UI
- [ ] Media upload interface, rate limiting, anti-spam and audit logging
- [ ] Automated unit / integration / security tests
- [ ] Configure Supabase secrets and deploy production website
- [ ] React Native mobile application and app-store release

## Health and safety

HealthCom is a peer community and educational platform, not a healthcare provider. Users should not share identifying medical records. Content moderation, qualified expert verification, privacy review and jurisdiction-specific legal review are required before public launch.
