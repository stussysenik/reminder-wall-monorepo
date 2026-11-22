import { isToday, shuffle, type Status, type Tab, type Task } from '@wall/db/domain'

export interface WallState {
  tasks: Task[]
  order: string[]
  seed: number
  tab: Tab
}

export type WallAction =
  | { type: 'hydrate'; tasks: Task[] }
  | { type: 'refresh' }
  | { type: 'tab'; tab: Tab }
  | { type: 'status'; id: string; status: Status }
  | { type: 'edit'; id: string; text: string }
  | { type: 'add'; task: Task }

export const initialState: WallState = { tasks: [], order: [], seed: 1, tab: 'all' }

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

export function visibleTasks(state: WallState): Task[] {
  const byId = new Map(state.tasks.map((task) => [task.id, task]))
  const ordered = state.order
    .map((id) => byId.get(id))
    .filter((task): task is Task => task !== undefined)
  return ordered.filter((task) =>
    state.tab === 'all'
      ? true
      : state.tab === 'today'
        ? isToday(task.dueAt)
        : task.status === 'done',
  )
}

export function tabCounts(state: WallState): Record<Tab, number> {
  return {
    all: state.tasks.length,
    today: state.tasks.filter((task) => isToday(task.dueAt)).length,
    done: state.tasks.filter((task) => task.status === 'done').length,
  }
}
