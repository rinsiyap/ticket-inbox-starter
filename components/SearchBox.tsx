
'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { Ticket } from '@/lib/types'

export function SearchBox() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const initialQuery = searchParams.get('q') ?? ''
  const [q, setQ] = useState(initialQuery)
  const [results, setResults] = useState<Ticket[]>([])
  const currentStatus = searchParams.get('status') ?? ''

  // Keep the input synchronized with browser Back and Forward.
  useEffect(() => {
    setQ(searchParams.get('q') ?? '')
  }, [searchParams])

  // Update the URL after the user pauses typing.
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())

      if (q.trim()) {
        params.set('q', q.trim())
      } else {
        params.delete('q')
      }

      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname)
    }, 400)

    return () => clearTimeout(timer)
  }, [q, pathname, router, searchParams])

  // Quick search with cancellation to prevent outdated results.
  useEffect(() => {
    if (!q.trim()) {
      setResults([])
      return
    }

    const controller = new AbortController()

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(q.trim())}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          setResults([])
          return
        }

        const data = await response.json()
        setResults(data.items ?? [])
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          setResults([])
        }
      }
    }, 200)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [q])

  return (
    <div className="search">
  <select
    value={currentStatus}
    onChange={(e) => {
      const params = new URLSearchParams(searchParams.toString())

      if (e.target.value) {
        params.set('status', e.target.value)
      } else {
        params.delete('status')
      }

      const query = params.toString()
      router.push(query ? `${pathname}?${query}` : pathname)
    }}
  >
    <option value="">All statuses</option>
    <option value="open">Open</option>
    <option value="in_progress">In Progress</option>
    <option value="resolved">Resolved</option>
    <option value="closed">Closed</option>
  </select>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Quick search..."
      />

      {results.length > 0 && (
        <ul className="results card">
          {results.map((t) => (
            <li key={t.id}>
              <Link href={`/tickets/${t.id}`}>{t.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
