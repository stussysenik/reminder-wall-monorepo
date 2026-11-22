import { isToday, shuffle, type MediaKind, type Status, type Tab, type Task } from '@wall/db/domain'

export interface WallState {
  tasks: Task[]
  order: string[]
  seed: number
  tab: Tab
  mediaFilter: MediaKind | null
}

export type WallAction =
  | { type: 'hydrate'; tasks: Task[] }
  | { type: 'refresh' }
  | { type: 'tab'; tab: Tab }
  | { type: 'mediaFilter'; kind: MediaKind | null }
  | { type: 'status'; id: string; status: Status }
  | { type: 'edit'; id: string; text: string }
  | { type: 'add'; task: Task }

export const initialState: WallState = {
  tasks: [],
  order: [],
  seed: 1,
  tab: 'all',
  mediaFilter: null,
}

// Keep existing ids in place; append ids the server added.
function ordered(tasks: Task[], previous: string[]): string[] {
  const ids = new Set(tasks.map((task) => task.id))
  const kept = previous.filter((id) => ids.has(id))
  const seen = new Set(kept)
  return [...kept, ...tasks.map((task) => task.id).filter((id) => !seen.has(id))]
}

export function wallReducer(state: WallState, action: WallAction): WallState {
  switch (action.type) {
    case 'hydrate':
      return { ...state, tasks: action.tasks, order: ordered(action.tasks, state.order) }
    case 'refresh': {
      const seed = state.seed + 1
      return { ...state, seed, order: shuffle(state.order, seed) }
    }
    case 'tab':
      return { ...state, tab: action.tab }
    case 'mediaFilter':
      return { ...state, mediaFilter: action.kind }
    case 'status':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.id ? { ...task, status: action.status } : task,
        ),
      }
    case 'edit':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.id ? { ...task, text: action.text } : task,
        ),
      }
    case 'add':
      return {
        ...state,
        tasks: [action.task, ...state.tasks],
        order: [action.task.id, ...state.order.filter((id) => id !== action.task.id)],
      }
  }
}

function inTab(task: Task, tab: Tab): boolean {
  return tab === 'all' ? true : tab === 'today' ? isToday(task.dueAt) : task.status === 'done'
}

function inMedia(task: Task, filter: MediaKind | null): boolean {
  return filter === null || task.media?.kind === filter
}

export function visibleTasks(state: WallState): Task[] {
  const byId = new Map(state.tasks.map((task) => [task.id, task]))
  const ordered = state.order
    .map((id) => byId.get(id))
    .filter((task): task is Task => task !== undefined)
  return ordered.filter((task) => inTab(task, state.tab) && inMedia(task, state.mediaFilter))
}

export function tabCounts(state: WallState): Record<Tab, number> {
  const base = state.tasks.filter((task) => inMedia(task, state.mediaFilter))
  return {
    all: base.length,
    today: base.filter((task) => isToday(task.dueAt)).length,
    done: base.filter((task) => task.status === 'done').length,
  }
}

export function mediaCounts(state: WallState): Record<MediaKind | 'all', number> {
  const base = state.tasks.filter((task) => inTab(task, state.tab))
  return {
    all: base.length,
    image: base.filter((task) => task.media?.kind === 'image').length,
    video: base.filter((task) => task.media?.kind === 'video').length,
    link: base.filter((task) => task.media?.kind === 'link').length,
    pdf: base.filter((task) => task.media?.kind === 'pdf').length,
  }
}
