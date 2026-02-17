# Bookmark Manager

A real-time bookmark management application built with Next.js, Supabase, and Tailwind CSS. Users can add, view, and delete bookmarks with automatic synchronization across multiple browser tabs.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database & Auth**: Supabase (PostgreSQL + Auth + Realtime)
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript
- **Deployment**: Vercel

## Design Inspiration

The visual theme is intentionally aligned with **Abstrabit’s dark, bold, gradient-based branding**. The app uses a deep dark background, high-contrast typography, and pink→orange gradient accents to echo the feel of a modern AI/SaaS dashboard while keeping the layout clean, minimal, and professional.

## Development Notes / Challenges Faced

### 1. Supabase table / 404 errors

**Problem:** All data requests to `/rest/v1/bookmarks` were failing with `404` and `PGRST205: Could not find the table 'public.bookmarks' in the schema cache`.  
**Cause:** The `bookmarks` table and its RLS policies existed only in the local SQL file and had not been applied to the actual Supabase project.  
**Solution:** Ran the SQL from `supabase/schema.sql` in the Supabase SQL Editor for the correct project, which created the table, RLS policies, indexes, and realtime publication entry.

### 2. Realtime updates required full page refresh

**Problem:** New bookmarks only appeared after a manual refresh, even though Supabase Realtime was configured in the frontend.  
**Cause:** The `bookmarks` table was not included in the `supabase_realtime` publication, so no realtime events were being broadcast.  
**Solution:** Enabled replication for the `bookmarks` table in **Database → Replication** (or by running `ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;`). After that, the `BookmarkList` subscription started receiving INSERT/DELETE events and the UI updated without refresh.

### 3. Environment variable & project mismatch

**Problem:** Authentication and data fetching sometimes failed because Supabase URL/keys did not match the project that actually contained the `bookmarks` table.  
**Cause:** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` were copied from a different Supabase project.  
**Solution:** Updated `.env` to use the API URL and anon key from the **same** project where `schema.sql` was executed, then restarted the dev server and Vercel deployment.

### 4. Next.js `useSearchParams` / Suspense build error

**Problem:** Vercel builds failed with `useSearchParams() should be wrapped in a suspense boundary at page "/login"`.  
**Cause:** In Next.js 16 App Router, `useSearchParams` in a client environment requires a Suspense boundary when used in a page that Next.js tries to prerender.  
**Solution:** Refactored `/login` so that:
- `app/login/page.tsx` is a server component that renders a `<Suspense>` boundary, and  
- a separate client component `app/login/LoginClient.tsx` contains the hooks (`useSearchParams`, `useRouter`, Supabase client) and UI.  
This satisfies the requirement and allows the page to prerender correctly on Vercel.

### 5. UI design and theming

**Problem:** The initial UI felt too generic and did not reflect the dark, bold style of Abstrabit’s branding.  
**Approach:** Iterated through a light theme, a neutral SaaS layout, and finally a dark, gradient-based dashboard that matches the company’s style.  
**Result:** Final UI uses a deep dark background, high-contrast typography, pink→orange gradients on key actions, and subtle hover/transition effects to keep the experience clean but visually “alive”.

## License

MIT

