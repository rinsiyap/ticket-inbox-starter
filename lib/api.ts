
import 'server-only'

import { cookies } from 'next/headers'

export const API_URL = process.env.API_URL ?? 'http://localhost:4000'

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('access_token')?.value

  const headers = new Headers(init.headers)
  headers.set('content-type', 'application/json')

  if (accessToken) {
    headers.set('authorization', `Bearer ${accessToken}`)
  }

  const method = (init.method ?? 'GET').toUpperCase()
  const maxAttempts = method === 'GET' ? 3 : 1

  let res: Response | undefined

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers,
        cache: 'no-store',
      })

      if (res.status < 500 || attempt === maxAttempts - 1) {
        break
      }
    } catch (error) {
      if (attempt === maxAttempts - 1) {
        throw error
      }
    }

    await new Promise((resolve) =>
      setTimeout(resolve, 500 * (attempt + 1)),
    )
  }

  if (!res) {
    throw new Error('Unable to connect to the ticket API.')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))

    throw new ApiError(
      res.status,
      body.error ?? 'unknown',
      body.message ?? res.statusText,
    )
  }

  if (res.status === 204) {
    return undefined as T
  }

  return res.json() as Promise<T>
}
