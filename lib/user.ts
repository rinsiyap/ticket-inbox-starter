
import 'server-only'

import { api, ApiError } from './api'
import type { User } from './types'

export async function getCurrentUser(): Promise<User | null> {
  try {
    return await api<User>('/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }

    throw error
  }
}
