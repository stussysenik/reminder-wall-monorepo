import type { MediaKind, Status, Tab, Task } from '@wall/db/domain'
import { useCallback, useEffect, useReducer, useState } from 'react'

import { addTask, fetchTasks, setTaskStatus, setTaskText, type AddTaskInput } from './api'
import { initialState, wallReducer, type WallState } from './state'

export interface UseWallOptions {
  baseUrl?: string
}

export interface WallController {
  state: WallState
  loading: boolean
  saving: boolean
  error: string | null
  reload: () => void
  add: (input: AddTaskInput) => Promise<void>
  setStatus: (id: string, status: Status) => Promise<void>
  edit: (id: string, text: string) => Promise<void>
  refresh: () => void
  setTab: (tab: Tab) => void
  setMediaFilter: (kind: MediaKind | null) => void
}

export function useWall({ baseUrl = '/api' }: UseWallOptions = {}): WallController {
  const [state, dispatch] = useReducer(wallReducer, initialState)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(0)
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

  const mutate = useCallback(async (work: () => Promise<Task>, apply: (task: Task) => void) => {
    setPending((n) => n + 1)
    setError(null)
    try {
      apply(await work())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Request failed')
    } finally {
      setPending((n) => n - 1)
    }
  }, [])

  return {
    state,
    loading,
    saving: pending > 0,
    error,
    reload: useCallback(() => setNonce((n) => n + 1), []),
    add: useCallback(
      (input: AddTaskInput) =>
        mutate(() => addTask(baseUrl, input), (task) => dispatch({ type: 'add', task })),
      [baseUrl, mutate],
    ),
    setStatus: useCallback(
      (id: string, status: Status) =>
        mutate(
          () => setTaskStatus(baseUrl, id, status),
          (task) => dispatch({ type: 'status', id: task.id, status: task.status }),
        ),
      [baseUrl, mutate],
    ),
    edit: useCallback(
      (id: string, text: string) =>
        mutate(
          () => setTaskText(baseUrl, id, text),
          (task) => dispatch({ type: 'edit', id: task.id, text: task.text }),
        ),
      [baseUrl, mutate],
    ),
    refresh: useCallback(() => dispatch({ type: 'refresh' }), []),
    setTab: useCallback((tab: Tab) => dispatch({ type: 'tab', tab }), []),
    setMediaFilter: useCallback((kind: MediaKind | null) => dispatch({ type: 'mediaFilter', kind }), []),
  }
}
