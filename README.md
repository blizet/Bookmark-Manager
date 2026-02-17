# Bookmark Manager

A real-time bookmark management application built with Next.js, Supabase, and Tailwind CSS. Users can add, view, and delete bookmarks with automatic synchronization across multiple browser tabs.

## Features

- 🔐 **Google OAuth Authentication** - Secure login with Google accounts only
- 📑 **Bookmark CRUD** - Add and delete bookmarks (title + URL)
- 🔒 **User Privacy** - Each user can only see and manage their own bookmarks
- ⚡ **Real-time Updates** - Changes automatically sync across all open tabs
- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS
- 🚀 **Vercel Ready** - Optimized for deployment on Vercel

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database & Auth**: Supabase (PostgreSQL + Auth + Realtime)
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript
- **Deployment**: Vercel

## Prerequisites

- Node.js 18+ installed
- A Supabase account ([sign up here](https://supabase.com))
- A Google OAuth application (for authentication)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the SQL from `supabase/schema.sql`:
   ```sql
   -- Copy and paste the contents of supabase/schema.sql
   ```
3. Go to **Authentication > Providers** and enable **Google OAuth**
4. Configure Google OAuth:
   - Get your Google OAuth credentials from [Google Cloud Console](https://console.cloud.google.com/)
   - Add your Google Client ID and Client Secret in Supabase
   - Add authorized redirect URLs:
     - `http://localhost:3000/auth/callback` (for local development)
     - `https://your-vercel-domain.vercel.app/auth/callback` (for production)

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Supabase credentials:
   - Get `NEXT_PUBLIC_SUPABASE_URL` from **Project Settings > API**
   - Get `NEXT_PUBLIC_SUPABASE_ANON_KEY` from **Project Settings > API**

### 4. Enable Realtime

1. In Supabase dashboard, go to **Database > Replication**
2. Enable replication for the `bookmarks` table
3. Or run this SQL if replication isn't enabled:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
   ```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-repo-url
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **New Project** and import your GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**

### 3. Update Supabase OAuth Redirect URL

1. In Supabase dashboard, go to **Authentication > URL Configuration**
2. Add your Vercel deployment URL to **Redirect URLs**:
   ```
   https://your-app.vercel.app/auth/callback
   ```

## Project Structure

```
├── app/
│   ├── auth/
│   │   └── callback/        # OAuth callback handler
│   ├── login/               # Login page
│   ├── layout.tsx          # Root layout with UserProvider
│   └── page.tsx            # Dashboard (main page)
├── components/
│   ├── BookmarkForm.tsx    # Add bookmark form
│   ├── BookmarkItem.tsx    # Individual bookmark card
│   └── BookmarkList.tsx    # Bookmark list with realtime
├── contexts/
│   └── UserContext.tsx     # Global user state management
├── lib/
│   └── supabase/
│       ├── client.ts       # Browser Supabase client
│       └── server.ts       # Server Supabase client
├── supabase/
│   └── schema.sql         # Database schema and RLS policies
└── README.md
```

## How It Works

### Authentication Flow

1. User clicks "Sign in with Google" on `/login`
2. Redirects to Google OAuth
3. Google redirects back to `/auth/callback`
4. Supabase exchanges code for session
5. User is redirected to dashboard (`/`)

### Realtime Updates

1. When a user logs in, the app subscribes to changes on the `bookmarks` table
2. The subscription filters by `user_id` to ensure privacy
3. When a bookmark is added/deleted:
   - The change is saved to Supabase
   - Supabase Realtime pushes the change to all subscribed clients
   - All open tabs automatically update without refresh

### Security

- **Row Level Security (RLS)**: Ensures users can only access their own bookmarks
- **Server-side validation**: All database operations are validated
- **OAuth-only**: No password storage or management needed

## Troubleshooting

### "Failed to sign in with Google"
- Check that Google OAuth is enabled in Supabase
- Verify redirect URLs are correctly configured
- Ensure Google OAuth credentials are correct

### "Realtime not working"
- Verify Realtime is enabled for the `bookmarks` table in Supabase
- Check browser console for errors
- Ensure you're using the correct Supabase project URL

### "Cannot read property 'user' of undefined"
- Make sure environment variables are set correctly
- Verify Supabase client is initialized properly

## Design Inspiration

The visual theme is intentionally aligned with **Abstrabit’s dark, bold, gradient-based branding**. The app uses a deep dark background, high-contrast typography, and pink→orange gradient accents to echo the feel of a modern AI/SaaS dashboard while keeping the layout clean, minimal, and professional.

## Development Notes / Challenges Faced

- **Supabase table not found (`PGRST205`)**: Initially the `bookmarks` table did not exist in the Supabase project, which caused 404 errors on `/rest/v1/bookmarks`. This was fixed by running the SQL in `supabase/schema.sql` in the Supabase SQL Editor for the correct project.
- **Realtime not updating without refresh**: Realtime events were not firing at first because the `bookmarks` table was not added to the `supabase_realtime` publication. Adding the table via **Database → Replication** (or running `ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;`) resolved this.
- **Environment configuration**: Mismatched or missing `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` values caused auth and data fetch issues. Ensuring these values came from the same Supabase project that had the `bookmarks` table solved the problem.
- **UI theming iterations**: The app went through several iterations (light theme, minimal theme, then a dark, gradient SaaS-style theme inspired by Abstrabit). Final styling uses a dark background with pink→orange gradient accents and subtle shadows/transitions to keep the UI clean but bold.

## License

MIT
