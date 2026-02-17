'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@/contexts/UserContext'
import BookmarkForm from '@/components/BookmarkForm'
import BookmarkList from '@/components/BookmarkList'

export default function Home() {
  const { user, loading, signOut } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect
  }

  const userInitial = user.email?.charAt(0).toUpperCase() ?? 'U'

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-black to-slate-950 text-slate-50">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
                Bookmark Manager
              </span>
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Save and revisit your favorite links with real‑time sync.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-end gap-2 text-right sm:flex">
              <span className="block text-xs font-medium text-slate-500">
                Signed in
              </span>
              <span className="block max-w-[14rem] truncate text-sm text-slate-100">
                {user.email}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-50 sm:h-10 sm:w-10">
                {userInitial}
              </div>
              <button
                onClick={signOut}
                className="rounded-full border border-transparent bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 focus:ring-offset-slate-950 sm:px-4 sm:text-sm"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)]">
          <div>
            <BookmarkForm />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-300">
                Your bookmarks
              </h2>
              <span className="rounded-full border border-pink-500/70 bg-pink-500/10 px-3 py-1 text-xs font-medium text-pink-200">
                Live synced
              </span>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-lg shadow-black/40 sm:p-5">
              <BookmarkList />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
