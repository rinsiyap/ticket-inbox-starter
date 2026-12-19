'use client'

import { useTransition } from 'react'
import { STATUS_OPTIONS } from '@/lib/status'
import { updateStatus } from '@/app/tickets/actions'
import type { TicketStatus } from '@/lib/types'

export function StatusSelect({ id, status }: { id: number; status: TicketStatus }) {
  const [pending, startTransition] = useTransition()

  return (
    <select
      defaultValue={status}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as TicketStatus
        startTransition(() => updateStatus(id, next))
      }}
    >
      {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}
