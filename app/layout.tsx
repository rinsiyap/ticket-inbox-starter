
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { getCategories } from '@/lib/tickets'
import { getCurrentUser } from '@/lib/user'
import { InboxBadge } from '@/components/InboxBadge'
import { logoutAction } from '@/app/login/actions'
import './globals.css'

export const metadata: Metadata = { title: 'Ticket Inbox' }
export const instant = false
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  return (
    <html lang="en">
      <body>
        {user ? (
          <div className="shell">
            <aside className="sidebar">
              <div className="brand">Ticket Inbox</div>

              <h2>Views</h2>
              <ul>
                <li>
                  <Link href="/tickets">All tickets</Link> <InboxBadge />
                </li>
              </ul>

              <h2>Categories</h2>
              <Suspense fallback={<p className="muted">Loading...</p>}>
                <CategoryList />
              </Suspense>

              <h2>Signed in as</h2>
              <p>{user.name}</p>
              <p className="muted">{user.email}</p>
              <p className="muted">
                {user.role === 'agent' ? 'Agent' : 'Viewer'}
              </p>

              <form action={logoutAction}>
                <button type="submit">Log out</button>
              </form>
            </aside>

            <main className="main">{children}</main>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  )
}

async function CategoryList() {
  const { items } = await getCategories()

  return (
    <ul>
      {items.map((c) => (
        <li key={c.id} className="muted">
          {c.name}
        </li>
      ))}
    </ul>
  )
}
