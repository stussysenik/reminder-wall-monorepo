import type { Status, Task } from '@wall/db/domain'
import { describe, expect, it } from 'vitest'

import { createApp, type AddTaskInput, type ApiRepo } from './app'

function fakeRepo(initial: Task[] = []): ApiRepo {
  let items = [...initial]
  const find = (id: string) => items.find((task) => task.id === id)
  return {
    async list() {
      return items
    },
    async seed() {
      return false
    },
    async add(input: AddTaskInput) {
      const task: Task = {
        id: `new-${items.length + 1}`,
        text: input.text,
        source: input.source ?? 'you',
        createdAt: '2026-11-22T00:00:00.000Z',
        status: 'open',
      }
      items = [...items, task]
      return task
    },
    async setStatus(id: string, status: Status) {
      const task = find(id)
      if (!task) return undefined
      const updated = { ...task, status }
      items = items.map((item) => (item.id === id ? updated : item))
      return updated
    },
    async setText(id: string, text: string) {
      const task = find(id)
      if (!task) return undefined
      const updated = { ...task, text }
      items = items.map((item) => (item.id === id ? updated : item))
      return updated
    },
  }
}

const seeded: Task[] = [
  { id: 't1', text: 'First', source: 'you', createdAt: '2026-11-22T00:00:00.000Z', status: 'open' },
  { id: 't2', text: 'Second', source: 'you', createdAt: '2026-11-22T00:00:00.000Z', status: 'done' },
]

describe('wall api', () => {
  it('GET /tasks returns tasks as JSON', async () => {
    const res = await createApp(fakeRepo(seeded)).request('/tasks')

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(seeded)
  })

  it('allows cross-origin reads for the Expo client', async () => {
    const res = await createApp(fakeRepo(seeded)).request('/tasks', {
      headers: { origin: 'http://localhost:3001' },
    })

    expect(res.headers.get('access-control-allow-origin')).toBe('*')
  })

  it('POST /tasks adds a task and returns 201', async () => {
    const repo = fakeRepo(seeded)
    const res = await createApp(repo).request('/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: 'Third', source: 'admin' }),
    })

    expect(res.status).toBe(201)
    expect((await res.json() as Task).text).toBe('Third')
    expect(await repo.list()).toHaveLength(3)
  })

  it('POST /tasks rejects an empty text with 400', async () => {
    const res = await createApp(fakeRepo()).request('/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: '   ' }),
    })

    expect(res.status).toBe(400)
  })

  it('PATCH /tasks/:id changes status and text, 404 for unknown id', async () => {
    const app = createApp(fakeRepo(seeded))

    const done = await app.request('/tasks/t1', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'snoozed' }),
    })
    expect(done.status).toBe(200)
    expect((await done.json() as Task).status).toBe('snoozed')

    const edited = await app.request('/tasks/t1', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: 'First edited' }),
    })
    expect((await edited.json() as Task).text).toBe('First edited')

    const missing = await app.request('/tasks/nope', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'done' }),
    })
    expect(missing.status).toBe(404)
  })
})
