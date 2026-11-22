import { useCallback, useEffect, useReducer, useState } from 'react'
import type { Task } from '@wall/db/domain'

import { fetchTasks } from './api'
import { initialState, wallReducer, type WallAction, type WallState } from './state'

export interface UseWallOptions {
  baseUrl?: string
}

export interface WallController {
  state: WallState
  dispatch: (action: WallAction) => void
  loading: boolean
  error: string | null
  reload: () => void
}

export function useWall({ baseUrl = '/api' }: UseWallOptions = {}): WallController {
  const [state, dispatch] = useReducer(wallReducer, initialState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    fetchTasks(baseUrl)
      .then((tasks: Task[]) => {
        if (active) dispatch({ type: 'hydrate', tasks })
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Failed to load tasks')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [baseUrl, nonce])

  return {
    state,
    dispatch,
    loading,
    error,
    reload: useCallback(() => setNonce((n) => n + 1), []),
  }
}
