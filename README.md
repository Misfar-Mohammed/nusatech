# NusaTech — Phones & Accessories Store (Indonesia)

A responsive, installable (PWA) e-commerce web application built for a University Human-Computer Interaction (HCI) project.

## Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling & Motion:** Tailwind CSS + Framer Motion (`framer-motion`)
- **Database, Auth, Realtime & Storage:** Supabase (PostgreSQL, Row Level Security, Google OAuth, Realtime)
- **Validation:** Zod (client + server)
- **Hosting:** Vercel

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
   ```
   Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
3. Run the database migration & seed data in **Supabase → SQL Editor**:
   - First run `supabase/migrations/0001_initial_schema.sql`
   - Then run `supabase/seed.sql`
4. Start the development server:
   ```bash
   npm run dev
   ```

## Supabase Auth & Redirect URLs
Under **Supabase → Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000` (or your Vercel URL in production)
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://your-vercel-domain.vercel.app/auth/callback`
- Enable **Google** under **Authentication → Providers** if using Google Sign-In.

## How to Create the First Admin Account
1. Register a normal account at `/register`.
2. Open **Supabase → SQL Editor** and run:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin-email@example.com';
   ```
3. Sign out and sign back in—an **Admin** link will appear in the top navigation bar, and `/admin` will be unlocked.
