import type { Task } from '@wall/db/domain'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function fetchTasks(baseUrl = '/api'): Promise<Task[]> {
  const response = await fetch(`${baseUrl}/tasks`)
  if (!response.ok) {
    throw new ApiError(response.status, `Failed to load tasks (${response.status})`)
  }
  return (await response.json()) as Task[]
}
