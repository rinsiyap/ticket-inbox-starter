
import { api } from './api'

import type { Category, TicketDetail, TicketPage, TicketStatus } from './types'
export async function getTickets(
  filters: { status?: string; q?: string } = {},
) {
  const params = new URLSearchParams()

  if (filters.status) params.set('status', filters.status)
  if (filters.q) params.set('q', filters.q)

  return api<TicketPage>(`/tickets?${params}`, {
    cache: 'no-store',
  })
}

export async function getTicket(id: number) {
  return api<TicketDetail>(`/tickets/${id}`, {
    cache: 'no-store',
  })
}

export async function getCategories() {
  return api<{ items: Category[] }>('/meta/categories')
}

export async function getRelatedTickets(id: number) {
  return api<{ items: { id: number; title: string; status: TicketStatus }[] }>(
    `/tickets/${id}/related`,
    { cache: 'no-store' },
  )
}