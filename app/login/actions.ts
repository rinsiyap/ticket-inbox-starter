
'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const API_URL = process.env.API_URL

export async function loginAction(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const returnTo = String(formData.get('returnTo') ?? '/tickets')

  const destination =
    returnTo.startsWith('/') && !returnTo.startsWith('//')
      ? returnTo
      : '/tickets'

  if (!email || !password || !API_URL) {
    redirect('/login?error=invalid')
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    })
  } catch {
    redirect('/login?error=unavailable')
  }

  if (!response.ok) {
    redirect('/login?error=invalid')
  }

  const tokens = await response.json()

  if (!tokens.accessToken || !tokens.refreshToken) {
    redirect('/login?error=unavailable')
  }

  const cookieStore = await cookies()
  const secure = process.env.NODE_ENV === 'production'

  cookieStore.set('access_token', tokens.accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: tokens.expiresIn ?? 60,
  })

  cookieStore.set('refresh_token', tokens.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
  })

  redirect(destination)
}

export async function logoutAction() {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refresh_token')?.value

  if (refreshToken && API_URL) {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      })
    } catch {
      // Clear local session even if the API is unavailable.
    }
  }

  cookieStore.delete('access_token')
  cookieStore.delete('refresh_token')

  redirect('/login')
}
