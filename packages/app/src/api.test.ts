import type { Task } from '@wall/db/domain'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { addTask, ApiError, resolveApiBaseUrl, setTaskStatus, setTaskText } from './api'

const task: Task = {
  id: 't1',
  text: 'Buy milk',
  source: 'you',
  createdAt: '2026-11-22T00:00:00.000Z',
  status: 'open',
}

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

afterEach(() => vi.unstubAllGlobals())

describe('api mutations', () => {
  it('addTask POSTs the payload and returns the created task', async () => {
    const fetch = vi.fn().mockResolvedValue(respond({ ...task, id: 'new-1' }, 201))
    vi.stubGlobal('fetch', fetch)

    const result = await addTask('/api', { text: 'Buy milk', kind: null })

    expect(result.id).toBe('new-1')
    const [url, init] = fetch.mock.calls[0]!
    expect(url).toBe('/api/tasks')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ text: 'Buy milk', kind: null })
  })

  it('setTaskStatus PATCHes status and returns the updated task', async () => {
    const fetch = vi.fn().mockResolvedValue(respond({ ...task, status: 'done' }))
    vi.stubGlobal('fetch', fetch)

    const result = await setTaskStatus('/api', 't1', 'done')

    expect(result.status).toBe('done')
    const [url, init] = fetch.mock.calls[0]!
    expect(url).toBe('/api/tasks/t1')
    expect(init.method).toBe('PATCH')
    expect(JSON.parse(init.body)).toEqual({ status: 'done' })
  })

  it('setTaskText PATCHes text and returns the updated task', async () => {
    const fetch = vi.fn().mockResolvedValue(respond({ ...task, text: 'Changed' }))
    vi.stubGlobal('fetch', fetch)

    const result = await setTaskText('/api', 't1', 'Changed')

    expect(result.text).toBe('Changed')
    const [url, init] = fetch.mock.calls[0]!
    expect(init.method).toBe('PATCH')
    expect(JSON.parse(init.body)).toEqual({ text: 'Changed' })
    expect(url).toBe('/api/tasks/t1')
  })

  it('throws ApiError carrying the status on a failed mutation', async () => {
    const fetch = vi.fn().mockResolvedValue(respond({ error: 'not found' }, 404))
    vi.stubGlobal('fetch', fetch)

    await expect(setTaskStatus('/api', 'missing', 'done')).rejects.toBeInstanceOf(ApiError)
    await expect(setTaskStatus('/api', 'missing', 'done')).rejects.toMatchObject({ status: 404 })
  })
})

describe('resolveApiBaseUrl', () => {
  it('uses the fallback when nothing is configured', () => {
    expect(resolveApiBaseUrl(undefined, 'http://localhost:8787')).toBe('http://localhost:8787')
  })

  it('uses the fallback for blank configuration', () => {
    expect(resolveApiBaseUrl('   ', 'http://localhost:8787')).toBe('http://localhost:8787')
  })

  it('keeps a configured URL and drops trailing slashes', () => {
    expect(resolveApiBaseUrl('  http://localhost:8787/api/  ', 'http://localhost:8787')).toBe(
      'http://localhost:8787/api',
    )
  })
})
