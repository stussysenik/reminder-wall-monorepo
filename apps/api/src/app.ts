import type { MediaKind, Status, Task } from '@wall/db/domain'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

export interface AddTaskInput {
  text: string
  source?: string
  kind?: MediaKind | null
}

export interface ApiRepo {
  list(): Promise<Task[]>
  seed(): Promise<boolean>
  add(input: AddTaskInput): Promise<Task>
  setStatus(id: string, status: Status): Promise<Task | undefined>
  setText(id: string, text: string): Promise<Task | undefined>
}

const json = (body: unknown, status: 200 | 201 | 400 | 404) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

export function createApp(repo: ApiRepo, basePath = '') {
  // Hono only prefixes routes registered after basePath is set at construction.
  const app = new Hono().basePath(basePath)
  // Expo web fetches this contract from another origin; Next mounts it same-origin.
  app.use('*', cors())

  app.get('/tasks', async () => json(await repo.list(), 200))

  app.post('/tasks', async (c) => {
    const body = await c.req.json().catch(() => null)
    const text = typeof body?.text === 'string' ? body.text.trim() : ''
    if (!text) return json({ error: 'text is required' }, 400)

    const task = await repo.add({
      text,
      source: typeof body.source === 'string' ? body.source : undefined,
      kind: body.kind ?? null,
    })
    return json(task, 201)
  })

  app.patch('/tasks/:id', async (c) => {
    const id = c.req.param('id')
    const body = await c.req.json().catch(() => null)
    if (!body) return json({ error: 'invalid body' }, 400)

    const updated =
      typeof body.status === 'string'
        ? await repo.setStatus(id, body.status)
        : typeof body.text === 'string'
          ? await repo.setText(id, body.text)
          : undefined

    if (!updated) return json({ error: 'not found' }, 404)
    return json(updated, 200)
  })

  return app
}

export type WallApi = ReturnType<typeof createApp>
