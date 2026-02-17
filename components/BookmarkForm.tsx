'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/contexts/UserContext'

export default function BookmarkForm() {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useUser()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim() || !url.trim()) {
      alert('Please fill in both title and URL')
      return
    }

    // Validate URL format
    try {
      new URL(url)
    } catch {
      alert('Please enter a valid URL (e.g., https://example.com)')
      return
    }

    if (!user) {
      alert('You must be logged in to add bookmarks')
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from('bookmarks')
      .insert({
        user_id: user.id,
        title: title.trim(),
        url: url.trim(),
      })

    if (error) {
      console.error('Error adding bookmark:', error)
      alert('Failed to add bookmark. Please try again.')
    } else {
      setTitle('')
      setUrl('')
    }

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-black/40">
      <h2 className="mb-1 text-lg font-semibold text-slate-50">Add a bookmark</h2>
      <p className="mb-4 text-xs text-slate-400">
        Paste a URL and give it a short title you&apos;ll recognize later.
      </p>
      <div className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-200">
            Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter bookmark title"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-50 shadow-xs focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-slate-200">
            URL
          </label>
          <input
            id="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-50 shadow-xs focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-full border border-transparent bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 px-4 py-2 text-sm font-medium text-white shadow-[0_0_24px_rgba(236,72,153,0.45)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Adding...' : 'Add Bookmark'}
        </button>
      </div>
    </form>
  )
}
