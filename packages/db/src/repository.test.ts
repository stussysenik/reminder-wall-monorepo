import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { createRepository } from './repository'

const migrationsFolder = fileURLToPath(new URL('../drizzle', import.meta.url))

async function freshRepository() {
  const client = createClient({ url: 'file::memory:' })
  const db = drizzle(client)
  await migrate(db, { migrationsFolder })
  return createRepository(db)
}

describe('wall repository', () => {
  it('seeds nine tasks covering all four media kinds and both non-open statuses', async () => {
    const repo = await freshRepository()

    const created = await repo.seed()
    const all = await repo.list()

    expect(created).toBe(true)
    expect(all).toHaveLength(9)
    expect(all.map((task) => task.media?.kind).filter(Boolean)).toEqual([
      'image',
      'video',
      'link',
      'pdf',
      'image',
    ])
    expect(new Set(all.map((task) => task.status))).toEqual(
      new Set(['open', 'done', 'snoozed', 'skipped']),
    )
  })

  it('does not reseed an already populated database', async () => {
    const repo = await freshRepository()

    await repo.seed()
    expect(await repo.seed()).toBe(false)
    expect(await repo.list()).toHaveLength(9)
  })

  it('adds a task, changes its status and text, then restores it', async () => {
    const repo = await freshRepository()

    const added = await repo.add({ text: 'Pay the invoice', source: 'admin' })
    expect(added.status).toBe('open')
    expect(added.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)

    expect((await repo.setStatus(added.id, 'snoozed'))?.status).toBe('snoozed')
    expect((await repo.setText(added.id, 'Pay the final invoice'))?.text).toBe('Pay the final invoice')
    expect((await repo.setStatus(added.id, 'open'))?.status).toBe('open')
    expect(await repo.list()).toHaveLength(1)
  })

  it('returns undefined for a status change on an unknown id', async () => {
    const repo = await freshRepository()

    expect(await repo.setStatus('missing', 'done')).toBeUndefined()
  })
})
