
'use client'

import { useEffect, useState } from 'react'

export function InboxBadge() {
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    let loading = false

    const load = async () => {
      if (loading) return

      loading = true

      try {
        const response = await fetch('/api/inbox-count', {
          cache: 'no-store',
        })

        if (!response.ok) {
          if (active) setOpen(null)
          return
        }

        const data = await response.json()

        if (active) {
          setOpen(
            typeof data.open === 'number' ? data.open : null,
          )
        }
      } catch {
        if (active) setOpen(null)
      } finally {
        loading = false
      }
    }

    load()

    const timer = setInterval(load, 15_000)

    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  return <span className="pill">{open ?? '–'}</span>
}
