import Link from 'next/link'
import { getRelatedTickets } from '@/lib/tickets'
import { StatusPill } from '@/components/StatusPill'

export async function RelatedTickets({ id }: { id: number }) {
  try {
    const { items } = await getRelatedTickets(id)

    return (
      <section className="card">
        <h2>Related tickets</h2>

        {items.length === 0 ? (
          <p className="muted">No related tickets found.</p>
        ) : (
          <ul>
            {items.map((ticket) => (
              <li key={ticket.id}>
                <Link href={`/tickets/${ticket.id}`}>
                  {ticket.title}
                </Link>{' '}
                <StatusPill status={ticket.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  } catch {
    return (
      <section className="card">
        <h2>Related tickets</h2>
        <p className="muted">
          Related tickets are temporarily unavailable.
        </p>
      </section>
    )
  }
}