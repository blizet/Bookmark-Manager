# Architecture Overview

## System Design

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Tab 1      │  │   Tab 2      │  │   Tab 3      │    │
│  │  Dashboard   │  │  Dashboard   │  │  Dashboard   │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
│         │                  │                  │            │
│         └──────────────────┼──────────────────┘            │
│                            │                               │
│                    ┌───────▼────────┐                      │
│                    │  Next.js App   │                      │
│                    │  (Vercel)      │                      │
│                    └───────┬────────┘                      │
└────────────────────────────┼───────────────────────────────┘
                             │
                             │ HTTPS
                             │
┌────────────────────────────▼───────────────────────────────┐
│                    Supabase Platform                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Auth       │  │  PostgreSQL  │  │  Realtime    │    │
│  │  (Google     │  │  Database    │  │  Pub/Sub     │    │
│  │   OAuth)     │  │              │  │              │    │
│  └──────────────┘  └──────┬───────┘  └──────┬───────┘    │
│                            │                  │            │
│                            └────────┬─────────┘            │
│                                     │                      │
│                            ┌────────▼────────┐            │
│                            │  bookmarks      │            │
│                            │  table          │            │
│                            │  (with RLS)     │            │
│                            └─────────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

## Component Flow

### Authentication Flow

```
User → Login Page → Google OAuth → Callback → Dashboard
  │                                    │
  └────────────────────────────────────┘
         (Session stored in cookies)
```

### Bookmark CRUD Flow

```
User Action → Component → Supabase Client → Database
                                      │
                                      ▼
                              Realtime Subscription
                                      │
                                      ▼
                              All Open Tabs Update
```

## File Structure

```
assignment/
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts          # OAuth callback handler
│   ├── login/
│   │   └── page.tsx              # Login page with Google OAuth
│   ├── layout.tsx                # Root layout with UserProvider
│   ├── page.tsx                  # Dashboard (main page)
│   └── globals.css               # Global styles
├── components/
│   ├── BookmarkForm.tsx          # Add bookmark form
│   ├── BookmarkItem.tsx          # Individual bookmark card
│   └── BookmarkList.tsx          # Bookmark list with realtime
├── contexts/
│   └── UserContext.tsx           # Global user state (Context API)
├── lib/
│   └── supabase/
│       ├── client.ts             # Browser Supabase client
│       └── server.ts             # Server Supabase client
├── middleware.ts                 # Auth middleware for route protection
├── supabase/
│   └── schema.sql                # Database schema + RLS policies
├── .env.example                  # Environment variables template
├── README.md                     # Setup instructions
└── ARCHITECTURE.md               # This file
```

## Data Flow

### 1. User Login

1. User clicks "Sign in with Google"
2. `BookmarkForm` calls `supabase.auth.signInWithOAuth()`
3. User redirected to Google OAuth
4. Google redirects to `/auth/callback`
5. Callback route exchanges code for session
6. User redirected to dashboard (`/`)
7. `UserContext` detects auth state change
8. User data stored in context + cookies

### 2. Adding a Bookmark

1. User fills form in `BookmarkForm`
2. Form submits → `supabase.from('bookmarks').insert()`
3. Database inserts bookmark with `user_id`
4. Supabase Realtime detects INSERT event
5. Realtime pushes event to all subscribed clients
6. `BookmarkList` subscription receives event
7. State updates → UI re-renders in all tabs

### 3. Deleting a Bookmark

1. User clicks delete in `BookmarkItem`
2. Component calls `supabase.from('bookmarks').delete()`
3. Database deletes bookmark (RLS ensures user owns it)
4. Supabase Realtime detects DELETE event
5. Realtime pushes event to all subscribed clients
6. `BookmarkList` subscription receives event
7. State updates → bookmark removed from UI in all tabs

## Security Architecture

### Row Level Security (RLS)

```sql
-- Users can only see their own bookmarks
CREATE POLICY "Users can view their own bookmarks"
  ON bookmarks FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own bookmarks
CREATE POLICY "Users can insert their own bookmarks"
  ON bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own bookmarks
CREATE POLICY "Users can delete their own bookmarks"
  ON bookmarks FOR DELETE
  USING (auth.uid() = user_id);
```

### Middleware Protection

- Unauthenticated users → redirected to `/login`
- Authenticated users → can access `/`
- Session refreshed automatically via middleware

## Realtime Architecture

### Subscription Setup

```typescript
const channel = supabase
  .channel('bookmarks-changes')
  .on('postgres_changes', {
    event: '*',  // INSERT, UPDATE, DELETE
    schema: 'public',
    table: 'bookmarks',
    filter: `user_id=eq.${user.id}`,  // Only user's bookmarks
  }, handleChange)
  .subscribe()
```

### Event Flow

```
Database Change → Supabase Realtime → WebSocket → Client Subscription → State Update → UI Re-render
```

## State Management

### User State (Global)
- **Location**: `UserContext`
- **Storage**: React Context + Supabase Session (cookies)
- **Updates**: Auth state changes from Supabase

### Bookmarks State (Component-level)
- **Location**: `BookmarkList` component
- **Storage**: React `useState`
- **Updates**: 
  - Initial fetch on mount
  - Realtime subscription events
  - Optimistic updates (optional)

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
```

## Deployment Architecture

```
GitHub Repository
       │
       ▼
   Vercel Build
       │
       ├─── Environment Variables (from Vercel dashboard)
       │
       ▼
   Production Deployment
       │
       └─── Supabase OAuth Redirect URL configured
```

## Key Design Decisions

1. **OAuth-only Auth**: No password management needed, more secure
2. **Context API**: Simple global state for user, no need for Redux
3. **Supabase Realtime**: Built-in WebSocket support, no custom WebSocket code
4. **RLS Policies**: Database-level security, not just application-level
5. **Server Components**: Used where possible for better performance
6. **Client Components**: Only where interactivity is needed ('use client')

## Scalability Considerations

- **Database**: PostgreSQL can handle millions of bookmarks
- **Realtime**: Supabase handles WebSocket connections efficiently
- **Vercel**: Auto-scales based on traffic
- **RLS**: Ensures queries are efficient (indexed on `user_id`)

## Future Enhancements (Not Required)

- Bookmark categories/tags
- Search functionality
- Bookmark editing
- Import/export bookmarks
- Bookmark descriptions
- Favorites/pinned bookmarks
