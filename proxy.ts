
import { NextRequest, NextResponse } from 'next/server'
import { refreshTokens } from './lib/auth'

function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1]
    if (!payload) return true

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(normalized)
    const claims = JSON.parse(decoded)

    return typeof claims.exp !== 'number' || claims.exp * 1000 <= Date.now() + 5000
  } catch {
    return true
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  let accessToken = request.cookies.get('access_token')?.value
  const refreshToken = request.cookies.get('refresh_token')?.value

  const secure = process.env.NODE_ENV === 'production'

  if (!accessToken || isTokenExpired(accessToken)) {
    if (refreshToken) {
      const tokens = await refreshTokens(refreshToken)

      if (tokens) {
        accessToken = tokens.accessToken

        // Make the refreshed tokens available during this request.
        request.cookies.set('access_token', tokens.accessToken)
        request.cookies.set('refresh_token', tokens.refreshToken)

        const response = NextResponse.next({
          request: { headers: request.headers },
        })

        response.cookies.set('access_token', tokens.accessToken, {
          httpOnly: true,
          secure,
          sameSite: 'lax',
          path: '/',
          maxAge: tokens.expiresIn || 60,
        })

        response.cookies.set('refresh_token', tokens.refreshToken, {
          httpOnly: true,
          secure,
          sameSite: 'lax',
          path: '/',
        })

        return response
      }
    }

    // API requests should receive JSON, not a login-page redirect.
    if (pathname.startsWith('/api/')) {
      const response = NextResponse.json(
        { error: 'unauthorized' },
        { status: 401 },
      )
      response.cookies.delete('access_token')
      response.cookies.delete('refresh_token')
      return response
    }

    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('returnTo', pathname + search)

    const response = NextResponse.redirect(loginUrl)
    response.cookies.delete('access_token')
    response.cookies.delete('refresh_token')
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/tickets/:path*', '/api/:path*'],
}
