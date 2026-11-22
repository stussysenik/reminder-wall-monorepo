import type { MediaKind, Status, Task } from '@wall/db/domain'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface AddTaskInput {
  text: string
  source?: string
  kind?: MediaKind | null
}

// One home for the API base URL rule. Expo supplies an absolute URL through
// EXPO_PUBLIC_API_BASE_URL; Next uses the relative '/api' default at the call site.
export function resolveApiBaseUrl(configured: string | undefined, fallback: string): string {
  const value = (configured ?? '').trim()
  return value ? value.replace(/\/+$/, '') : fallback
}

async function request<T>(url: string, init: RequestInit | undefined, failure: string): Promise<T> {
  const response = await fetch(url, init)
  if (!response.ok) {
    throw new ApiError(response.status, `${failure} (${response.status})`)
  }
  return (await response.json()) as T
}

export function fetchTasks(baseUrl = '/api'): Promise<Task[]> {
  return request<Task[]>(`${baseUrl}/tasks`, undefined, 'Failed to load tasks')
}

const jsonInit = (method: 'POST' | 'PATCH', body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
})

export function addTask(baseUrl: string, input: AddTaskInput): Promise<Task> {
  return request<Task>(`${baseUrl}/tasks`, jsonInit('POST', input), 'Failed to add task')
}

export function setTaskStatus(baseUrl: string, id: string, status: Status): Promise<Task> {
  return request<Task>(
    `${baseUrl}/tasks/${encodeURIComponent(id)}`,
    jsonInit('PATCH', { status }),
    'Failed to update task',
  )
}

export function setTaskText(baseUrl: string, id: string, text: string): Promise<Task> {
  return request<Task>(
    `${baseUrl}/tasks/${encodeURIComponent(id)}`,
    jsonInit('PATCH', { text }),
    'Failed to update task',
  )
}
