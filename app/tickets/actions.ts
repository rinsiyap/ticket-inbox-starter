
'use server'

import { api } from '@/lib/api'
import { getCurrentUser } from '@/lib/user'
import type { TicketStatus } from '@/lib/types'
import { revalidatePath } from 'next/cache'
const VALID_STATUSES: TicketStatus[] = [
  'open',
  'in_progress',
  'resolved',
  'closed',
]

export async function updateStatus(id: number, status: TicketStatus) {
  const user = await getCurrentUser()

  if (!user || user.role !== 'agent') {
    throw new Error('You are not authorized to update ticket status.')
  }

  if (!Number.isInteger(id) || id <= 0 || !VALID_STATUSES.includes(status)) {
    throw new Error('Invalid ticket update.')
  }

  await api(`/tickets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  revalidatePath('/tickets')
revalidatePath(`/tickets/${id}`)
}
