'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Bookmark {
  id: string
  title: string
  url: string
  created_at: string
}

interface BookmarkItemProps {
  bookmark: Bookmark
}

export default function BookmarkItem({ bookmark }: BookmarkItemProps) {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this bookmark?')) {
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', bookmark.id)

    if (error) {
      console.error('Error deleting bookmark:', error)
      alert('Failed to delete bookmark. Please try again.')
    }

    setLoading(false)
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-500/70 hover:shadow-[0_0_22px_rgba(236,72,153,0.35)]">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-slate-50 sm:text-base">
          {bookmark.title}
        </h3>
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block truncate text-xs text-slate-400 underline-offset-2 hover:text-pink-300 hover:underline sm:text-sm"
        >
          {bookmark.url}
        </a>
        <p className="mt-1 text-xs text-slate-500">
          {new Date(bookmark.created_at).toLocaleDateString()}
        </p>
      </div>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="ml-3 inline-flex items-center rounded-full border border-transparent bg-red-500 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
      >
        {loading ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  )
}
