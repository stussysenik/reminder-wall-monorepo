import { describe, expect, it } from 'vitest'

import { dayKey, type Task } from '@wall/db/domain'

import { initialState, tabCounts, visibleTasks, wallReducer } from './state'

const today = dayKey(new Date())

const task = (id: string, patch: Partial<Task> = {}): Task => ({
  id,
  text: `Task ${id}`,
  source: 'work',
  createdAt: new Date().toISOString(),
  status: 'open',
  ...patch,
})

describe('wallReducer', () => {
  it('hydrates tasks and keeps a stable order across re-hydration', () => {
    const first = wallReducer(initialState, { type: 'hydrate', tasks: [task('a'), task('b')] })
    expect(first.tasks.map((t) => t.id)).toEqual(['a', 'b'])
    expect(first.order).toEqual(['a', 'b'])

    const second = wallReducer(first, {
      type: 'hydrate',
      tasks: [task('b'), task('c'), task('a')],
    })
    expect(second.order).toEqual(['a', 'b', 'c'])
  })

  it('reshuffles deterministically on refresh without mutating tasks', () => {
    const hydrated = wallReducer(initialState, {
      type: 'hydrate',
      tasks: [task('a'), task('b'), task('c'), task('d')],
    })
    const refreshed = wallReducer(hydrated, { type: 'refresh' })
    expect(refreshed.seed).toBe(hydrated.seed + 1)
    expect(refreshed.tasks).toBe(hydrated.tasks)
    expect(refreshed.order).not.toEqual(hydrated.order)

    const again = wallReducer(refreshed, { type: 'refresh' })
    expect(again.seed).toBe(refreshed.seed + 1)
    expect(again.order).not.toEqual(refreshed.order)
  })

  it('applies status, edit and add immutably', () => {
    const hydrated = wallReducer(initialState, {
      type: 'hydrate',
      tasks: [task('a')],
    })
    const done = wallReducer(hydrated, { type: 'status', id: 'a', status: 'done' })
    expect(done.tasks[0]!.status).toBe('done')
    expect(hydrated.tasks[0]!.status).toBe('open')

    const edited = wallReducer(done, { type: 'edit', id: 'a', text: 'Changed' })
    expect(edited.tasks[0]!.text).toBe('Changed')
    expect(done.tasks[0]!.text).toBe('Task a')

    const added = wallReducer(edited, { type: 'add', task: task('new') })
    expect(added.tasks.map((t) => t.id)).toEqual(['new', 'a'])
    expect(added.order[0]).toBe('new')
  })
})

describe('visibleTasks', () => {
  const state = wallReducer(initialState, {
    type: 'hydrate',
    tasks: [
      task('today', { dueAt: today }),
      task('later', { dueAt: '2030-01-01' }),
      task('done', { status: 'done' }),
    ],
  })

  it('shows all tasks on the all tab', () => {
    expect(visibleTasks(state).map((t) => t.id)).toEqual(['today', 'later', 'done'])
  })

  it('filters by today and done', () => {
    const todayTab = wallReducer(state, { type: 'tab', tab: 'today' })
    expect(visibleTasks(todayTab).map((t) => t.id)).toEqual(['today'])

    const doneTab = wallReducer(state, { type: 'tab', tab: 'done' })
    expect(visibleTasks(doneTab).map((t) => t.id)).toEqual(['done'])
  })

  it('counts each tab', () => {
    expect(tabCounts(state)).toEqual({ all: 3, today: 1, done: 1 })
  })
})
