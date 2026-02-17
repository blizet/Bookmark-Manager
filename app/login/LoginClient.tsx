'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/contexts/UserContext'

export default function LoginClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useUser()
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!loading && user) {
      router.push('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    const authError = searchParams.get('error')
    if (authError === 'auth_failed') {
      setError('Authentication failed. Please try again.')
    }
  }, [searchParams])

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      console.error('Error signing in:', error)
      alert('Failed to sign in with Google. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-lg text-slate-200">Loading...</div>
      </div>
    )
  }

  if (user) {
    return null // Will redirect
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-950 via-black to-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950/80 p-8 shadow-2xl shadow-black/60 backdrop-blur">
        <h1 className="mb-3 text-center text-3xl font-semibold tracking-tight">
          <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 bg-clip-text text-transparent">
            Bookmark Manager
          </span>
        </h1>
        <p className="mb-8 text-center text-sm text-slate-400">
          Sign in with Google to sync your bookmarks across devices.
        </p>
        {error && (
          <div className="mb-4 rounded-md bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}
        <button
          onClick={handleGoogleLogin}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-transparent bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_rgba(236,72,153,0.45)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              className="h-5 w-5"
            >
              <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3C33.8 32.9 29.3 36 24 36c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l5.7-5.7C34.6 4.1 29.6 2 24 2 12.9 2 4 10.9 4 22s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
              />
              <path
                fill="#FF3D00"
                d="M6.3 14.7l6.6 4.8C14.4 16 18.8 13 24 13c3.1 0 5.9 1.1 8.1 2.9l5.7-5.7C34.6 4.1 29.6 2 24 2 16.1 2 9.2 6.5 6.3 14.7z"
              />
              <path
                fill="#4CAF50"
                d="M24 42c5.2 0 10-2 13.6-5.4l-6.3-5.3C29.1 32.5 26.7 33.5 24 33.5c-5.2 0-9.6-3.1-11.3-7.5l-6.5 5C9.2 37.5 16.1 42 24 42z"
              />
              <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-1.1 2.6-3 4.6-5.7 6l6.3 5.3C34.9 40 40 36.3 42.7 30.8c.8-1.6 1.3-3.5 1.3-5.8 0-1.2-.1-2.3-.4-3.5z"
              />
            </svg>
          </span>
          <span className="text-white">Sign in with Google</span>
        </button>
      </div>
    </div>
  )
}

