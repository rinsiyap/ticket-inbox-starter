
const API_URL = process.env.API_URL

type TokenPair = {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

// Share an ongoing refresh request instead of reusing
// the same refresh token in concurrent requests.
const refreshRequests = new Map<
  string,
  Promise<TokenPair | null>
>()

export async function refreshTokens(
  refreshToken: string,
): Promise<TokenPair | null> {
  const existingRequest = refreshRequests.get(refreshToken)

  if (existingRequest) {
    return existingRequest
  }

  const request = (async (): Promise<TokenPair | null> => {
    if (!API_URL) return null

    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      })

      if (!response.ok) return null

      const tokens = (await response.json()) as TokenPair

      if (!tokens.accessToken || !tokens.refreshToken) {
        return null
      }

      return tokens
    } catch {
      return null
    }
  })()

  refreshRequests.set(refreshToken, request)

  try {
    return await request
  } finally {
    refreshRequests.delete(refreshToken)
  }
}
