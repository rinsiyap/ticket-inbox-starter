
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCurrentUser } from '@/lib/user'

const API_URL = process.env.API_URL

export async function GET() {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('access_token')?.value

  if (!accessToken || !API_URL) {
    return NextResponse.json(
      { error: 'unauthorized' },
      { status: 401 },
    )
  }

  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { error: 'unauthorized' },
        { status: 401 },
      )
    }

    const response = await fetch(
      `${API_URL}/tickets/inbox-count`,
      {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      },
    )

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Unable to load inbox count' },
        { status: response.status },
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      { error: 'Inbox count service unavailable' },
      { status: 503 },
    )
  }
}
