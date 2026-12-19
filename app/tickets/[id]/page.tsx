import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTicket } from '@/lib/tickets'
import { ApiError } from '@/lib/api'
import { StatusPill } from '@/components/StatusPill'
import { getCurrentUser } from '@/lib/user'
import { Suspense } from 'react'
import { RelatedTickets } from '@/components/RelatedTickets'
export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await getCurrentUser()

if (!user) {
  notFound()
}
  const ticketId = Number(id)

  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    notFound()
  }

  let ticket

  try {
    ticket = await getTicket(ticketId)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound()
    }

    throw error
  }
if (ticket.team !== user.team) {
  notFound()
}
  return (
    <>
      <p>
        <Link href="/tickets">← All tickets</Link>
      </p>

      <div className="card">
        <h1>{ticket.title}</h1>

        <p className="muted">Ticket #{ticket.id}</p>

        <div className="toolbar">
          <StatusPill status={ticket.status} />
          <span>{ticket.priority} priority</span>
        </div>

        <hr />

        <h2>Description</h2>
        <p>{ticket.description || 'No description available.'}</p>

        <hr />

        <h2>Ticket information</h2>

        <p><strong>Category:</strong> {ticket.category.name}</p>
        <p><strong>Team:</strong> {ticket.team}</p>
        <p><strong>Assignee:</strong> {ticket.assignee?.name ?? 'Unassigned'}</p>
        <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleString()}</p>
        <p><strong>Last updated:</strong> {new Date(ticket.updatedAt).toLocaleString()}</p>
      </div>

      <Suspense
        fallback={
          <div className="card">
            <p className="muted">Loading related tickets...</p>
          </div>
        }
      >
        <RelatedTickets id={ticketId} />
      </Suspense>
    </>
  )
}