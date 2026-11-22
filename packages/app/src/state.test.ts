import { describe, expect, it } from 'vitest'

import { dayKey, type Task } from '@wall/db/domain'

import { initialState, mediaCounts, tabCounts, visibleTasks, wallReducer } from './state'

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

describe('media filter', () => {
  const state = wallReducer(initialState, {
    type: 'hydrate',
    tasks: [
      task('img', { dueAt: today, media: { kind: 'image', uri: 'img', alt: 'img' } }),
      task('vid', { media: { kind: 'video', uri: 'vid', label: 'vid' } }),
      task('lnk', {
        status: 'done',
        media: { kind: 'link', url: 'lnk', domain: 'lnk', title: 'lnk', description: 'lnk' },
      }),
      task('pdf', { media: { kind: 'pdf', uri: 'pdf', title: 'pdf', pages: 1 } }),
      task('txt'),
    ],
  })

  it('stores the media filter immutably', () => {
    const filtered = wallReducer(state, { type: 'mediaFilter', kind: 'pdf' })
    expect(filtered.mediaFilter).toBe('pdf')
    expect(state.mediaFilter).toBe(null)
  })

  it('filters visible tasks by media kind', () => {
    for (const [kind, id] of [
      ['image', 'img'],
      ['video', 'vid'],
      ['link', 'lnk'],
      ['pdf', 'pdf'],
    ] as const) {
      const filtered = wallReducer(state, { type: 'mediaFilter', kind })
      expect(visibleTasks(filtered).map((t) => t.id)).toEqual([id])
    }
    expect(visibleTasks(state).map((t) => t.id)).toEqual(['img', 'vid', 'lnk', 'pdf', 'txt'])
  })

  it('combines the media filter with the tab filter', () => {
    const imageToday = wallReducer(
      wallReducer(state, { type: 'mediaFilter', kind: 'image' }),
      { type: 'tab', tab: 'today' },
    )
    expect(visibleTasks(imageToday).map((t) => t.id)).toEqual(['img'])

    const linkDone = wallReducer(
      wallReducer(state, { type: 'mediaFilter', kind: 'link' }),
      { type: 'tab', tab: 'done' },
    )
    expect(visibleTasks(linkDone).map((t) => t.id)).toEqual(['lnk'])

    const pdfDone = wallReducer(
      wallReducer(state, { type: 'mediaFilter', kind: 'pdf' }),
      { type: 'tab', tab: 'done' },
    )
    expect(visibleTasks(pdfDone)).toEqual([])
  })

  it('updates tab counts within the active media filter', () => {
    expect(tabCounts(state)).toEqual({ all: 5, today: 1, done: 1 })
    const image = wallReducer(state, { type: 'mediaFilter', kind: 'image' })
    expect(tabCounts(image)).toEqual({ all: 1, today: 1, done: 0 })
    const link = wallReducer(state, { type: 'mediaFilter', kind: 'link' })
    expect(tabCounts(link)).toEqual({ all: 1, today: 0, done: 1 })
  })

  it('counts each media kind within the active tab', () => {
    expect(mediaCounts(state)).toEqual({ all: 5, image: 1, video: 1, link: 1, pdf: 1 })
    const todayTab = wallReducer(state, { type: 'tab', tab: 'today' })
    expect(mediaCounts(todayTab)).toEqual({ all: 1, image: 1, video: 0, link: 0, pdf: 0 })
  })
})
