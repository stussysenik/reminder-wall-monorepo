import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

import type { Media, Status, Task } from './domain'

export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  text: text('text').notNull(),
  source: text('source').notNull(),
  createdAt: text('created_at').notNull(),
  dueAt: text('due_at'),
  status: text('status', { enum: ['open', 'done', 'snoozed', 'skipped'] })
    .notNull()
    .default('open'),
  media: text('media', { mode: 'json' }).$type<Media>(),
})

export type TaskRow = typeof tasks.$inferSelect
export type NewTaskRow = typeof tasks.$inferInsert

export function toRow(task: Task): NewTaskRow {
  return {
    id: task.id,
    text: task.text,
    source: task.source,
    createdAt: task.createdAt,
    dueAt: task.dueAt ?? null,
    status: task.status,
    media: task.media ?? null,
  }
}

export function toTask(row: TaskRow): Task {
  const task: Task = {
    id: row.id,
    text: row.text,
    source: row.source,
    createdAt: row.createdAt,
    status: row.status,
  }
  if (row.dueAt) task.dueAt = row.dueAt
  if (row.media) task.media = row.media
  return task
}

export type { Media, MediaKind, Status, Task } from './domain'
