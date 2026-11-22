export type MediaKind = 'image' | 'video' | 'link' | 'pdf'

export type Media =
  | { kind: 'image'; uri: string; alt: string }
  | { kind: 'video'; uri: string; label: string }
  | { kind: 'link'; url: string; domain: string; title: string; description: string }
  | { kind: 'pdf'; uri: string; title: string; pages: number }

export function mediaTarget(media: Media): string {
  return media.kind === 'link' ? media.url : media.uri
}

export type Status = 'open' | 'done' | 'snoozed' | 'skipped'

export type Tab = 'all' | 'today' | 'done'

export interface Task {
  id: string
  text: string
  source: string
  createdAt: string
  dueAt?: string
  status: Status
  media?: Media
}

// Deterministic PRNG so a seed always produces the same order.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const random = mulberry32(seed)
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

export function dayKey(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function isToday(iso: string | undefined): boolean {
  return iso !== undefined && dayKey(new Date(iso)) === dayKey(new Date())
}
