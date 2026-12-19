import { Suspense } from 'react'
import { getTickets } from '@/lib/tickets'
import { getCurrentUser } from '@/lib/user'
import { SearchBox } from '@/components/SearchBox'
import { TicketTable } from '@/components/TicketTable'
export const instant = false
export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const params = await searchParams
  const user = await getCurrentUser()

  return (
    <>
      <div className="topbar">
        <h1>Tickets</h1>
        <SearchBox />
      </div>

      <Suspense fallback={<p className="muted">Loading tickets...</p>}>
        <TicketList
          status={params.status}
          q={params.q}
          isAgent={user?.role === 'agent'}
        />
      </Suspense>
    </>
  )
}

async function TicketList({
  status,
  q,
  isAgent,
}: {
  status?: string
  q?: string
  isAgent: boolean
}) {
  const page = await getTickets({ status, q })

  return <TicketTable tickets={page.items} isAgent={isAgent} />
}