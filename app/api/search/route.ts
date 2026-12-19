
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCurrentUser } from '@/lib/user'
const API_URL = process.env.API_URL

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('access_token')?.value

  if (!accessToken || !API_URL) {
    return NextResponse.json(
      { error: 'unauthorized' },
      { status: 401 },
    )
  }

  const q = request.nextUrl.searchParams.get('q') ?? ''

  try {
    const response = await fetch(
      `${API_URL}/tickets?q=${encodeURIComponent(q)}&limit=5`,
      {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      },
    )

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Unable to search tickets' },
        { status: response.status },
      )
    }

   const data = await response.json()
const user = await getCurrentUser()

if (!user) {
  return NextResponse.json(
    { error: 'unauthorized' },
    { status: 401 },
  )
}

const items = (data.items ?? []).filter(
  (ticket: { team: string }) => ticket.team === user.team,
)

return NextResponse.json({
  ...data,
  items,
})
  } catch {
    return NextResponse.json(
      { error: 'Search service unavailable' },
      { status: 503 },
    )
  }
}
