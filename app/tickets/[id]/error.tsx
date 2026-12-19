
'use client'

export default function TicketError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="card">
      <h2>Unable to load ticket</h2>
      <p className="muted">
        Something went wrong while loading this ticket.
        Please try again.
      </p>
      <button onClick={() => reset()}>
        Retry
      </button>
    </div>
  )
}
