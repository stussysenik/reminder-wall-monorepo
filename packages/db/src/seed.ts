import { dayKey, type MediaKind, type Task } from './domain'

const NNG = 'https://www.nngroup.com/articles/ten-usability-heuristics/'
const ARENA = 'https://www.are.na/'
const PAUL_GRAHAM = 'https://paulgraham.com/greatwork.html'
const CONTAINER_QUERIES =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_container_queries'
const MYMIND = 'https://mymind.com/'
const SPOTIFY = 'https://open.spotify.com/'
const VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
const PDF = 'https://arxiv.org/pdf/1706.03762'

const PLANTS = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80'
const FOOD = 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1200&q=80'
const BEACH = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80'

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()
const later = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

export function createSeedTasks(): Task[] {
  const today = dayKey(new Date())
  return [
    {
      id: 't1',
      text: 'Ten Usability Heuristics — worth re-reading before the design review',
      source: 'reading',
      createdAt: hoursAgo(2),
      dueAt: today,
      status: 'open',
      media: {
        kind: 'link',
        url: NNG,
        domain: 'nngroup.com',
        title: 'Ten Usability Heuristics',
        description: 'Nielsen Norman Group',
      },
    },
    {
      id: 't2',
      text: 'Balcony garden ideas for the spring replant',
      source: 'home',
      createdAt: hoursAgo(4),
      dueAt: today,
      status: 'open',
      media: { kind: 'image', uri: PLANTS, alt: 'Green balcony plants' },
    },
    {
      id: 't3',
      text: 'A short flower clip — useful for the motion study',
      source: 'reference',
      createdAt: hoursAgo(6),
      dueAt: today,
      status: 'open',
      media: { kind: 'video', uri: VIDEO, label: 'Flower study' },
    },
    {
      id: 't4',
      text: 'Are.na — keep collecting visual references here',
      source: 'inspiration',
      createdAt: hoursAgo(9),
      status: 'open',
      media: {
        kind: 'link',
        url: ARENA,
        domain: 'are.na',
        title: 'Are.na',
        description: 'A place to collect and connect ideas',
      },
    },
    {
      id: 't5',
      text: 'Attention Is All You Need — the paper behind the transformer',
      source: 'reading',
      createdAt: hoursAgo(12),
      dueAt: later(1),
      status: 'open',
      media: { kind: 'pdf', uri: PDF, title: 'Attention Is All You Need', pages: 15 },
    },
    {
      id: 't6',
      text: 'Try the new note layout on the wall',
      source: 'ideas',
      createdAt: hoursAgo(20),
      dueAt: today,
      status: 'open',
    },
    {
      id: 't7',
      text: 'Good and Bad Procrastination — finished reading',
      source: 'reading',
      createdAt: hoursAgo(26),
      status: 'done',
      media: {
        kind: 'link',
        url: PAUL_GRAHAM,
        domain: 'paulgraham.com',
        title: 'Good and Bad Procrastination',
        description: 'Paul Graham',
      },
    },
    {
      id: 't8',
      text: 'Dinner ideas for next week',
      source: 'food',
      createdAt: hoursAgo(30),
      status: 'open',
      media: { kind: 'image', uri: FOOD, alt: 'Plated dinner' },
    },
    {
      id: 't9',
      text: 'CSS Container Queries — revisit when the card grid changes',
      source: 'reference',
      createdAt: hoursAgo(36),
      dueAt: later(2),
      status: 'snoozed',
      media: {
        kind: 'link',
        url: CONTAINER_QUERIES,
        domain: 'developer.mozilla.org',
        title: 'CSS Container Queries',
        description: 'MDN Web Docs',
      },
    },
    {
      id: 't10',
      text: 'Coastal trip photos — maybe next summer',
      source: 'travel',
      createdAt: hoursAgo(42),
      status: 'skipped',
      media: { kind: 'image', uri: BEACH, alt: 'Empty beach and blue sea' },
    },
    {
      id: 't11',
      text: 'mymind — the reference for how saved things should feel',
      source: 'tools',
      createdAt: hoursAgo(48),
      dueAt: today,
      status: 'open',
      media: {
        kind: 'link',
        url: MYMIND,
        domain: 'mymind.com',
        title: 'mymind',
        description: 'A better way to remember things',
      },
    },
    {
      id: 't12',
      text: 'Spotify — queue for the afternoon',
      source: 'music',
      createdAt: hoursAgo(54),
      status: 'open',
      media: {
        kind: 'link',
        url: SPOTIFY,
        domain: 'open.spotify.com',
        title: 'Spotify',
        description: 'Music for the queue',
      },
    },
  ]
}

export function createTask(
  text: string,
  kind: MediaKind | null,
  id: string,
  source = 'you',
): Task {
  const defaultMedia = {
    image: { kind: 'image' as const, uri: PLANTS, alt: 'Green balcony plants' },
    video: { kind: 'video' as const, uri: VIDEO, label: 'Flower study' },
    link: {
      kind: 'link' as const,
      url: NNG,
      domain: 'nngroup.com',
      title: 'Ten Usability Heuristics',
      description: 'Nielsen Norman Group',
    },
    pdf: { kind: 'pdf' as const, uri: PDF, title: 'Attention Is All You Need', pages: 15 },
  }
  return {
    id,
    text,
    source,
    createdAt: new Date().toISOString(),
    dueAt: dayKey(new Date()),
    status: 'open',
    media: kind === null ? undefined : defaultMedia[kind],
  }
}
