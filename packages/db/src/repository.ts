import { randomUUID } from 'node:crypto'

import { eq } from 'drizzle-orm'

import { db as defaultDb, type WallDatabase } from './client'
import type { MediaKind, Status, Task } from './domain'
import { createSeedTasks, createTask } from './seed'
import { tasks, toRow, toTask, type NewTaskRow } from './schema'

export interface AddTaskInput {
  text: string
  source?: string
  kind?: MediaKind | null
}

export function createRepository(db: WallDatabase) {
  async function update(id: string, patch: Partial<NewTaskRow>): Promise<Task | undefined> {
    const rows = await db.update(tasks).set(patch).where(eq(tasks.id, id)).returning()
    return rows[0] ? toTask(rows[0]) : undefined
  }

  return {
    async list(): Promise<Task[]> {
      const rows = await db.select().from(tasks)
      return rows.map(toTask)
    },

    async seed(): Promise<boolean> {
      const existing = await db.select({ id: tasks.id }).from(tasks).limit(1)
      if (existing.length > 0) return false
      await db.insert(tasks).values(createSeedTasks().map(toRow))
      return true
    },

    async add(input: AddTaskInput): Promise<Task> {
      const task = createTask(input.text, input.kind ?? null, randomUUID(), input.source)
      await db.insert(tasks).values(toRow(task))
      return task
    },

    async setStatus(id: string, status: Status): Promise<Task | undefined> {
      return update(id, { status })
    },

    async setText(id: string, text: string): Promise<Task | undefined> {
      return update(id, { text })
    },
  }
}

export type Repository = ReturnType<typeof createRepository>

export const repo = createRepository(defaultDb)
