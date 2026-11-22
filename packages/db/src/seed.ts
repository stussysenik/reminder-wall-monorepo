import { dayKey, type MediaKind, type Task } from './domain'

const VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
const PDF = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'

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
      text: 'Review the handoff notes before the Friday sync',
      source: 'work',
      createdAt: hoursAgo(2),
      dueAt: today,
      status: 'open',
    },
    {
      id: 't2',
      text: 'Water the plants on the balcony',
      source: 'home',
      createdAt: hoursAgo(4),
      dueAt: today,
      status: 'open',
      media: { kind: 'image', uri: 'https://picsum.photos/seed/balcony/1200/675', alt: 'Balcony plants' },
    },
    {
      id: 't3',
      text: 'Watch the product walkthrough, then note two questions',
      source: 'work',
      createdAt: hoursAgo(6),
      dueAt: today,
      status: 'open',
      media: { kind: 'video', uri: VIDEO, label: 'Product walkthrough' },
    },
    {
      id: 't4',
      text: 'Read the updated API guidelines',
      source: 'reading',
      createdAt: hoursAgo(9),
      status: 'open',
      media: {
        kind: 'link',
        url: 'https://docs.expo.dev/',
        domain: 'docs.expo.dev',
        title: 'Expo documentation',
        description: 'Guides and API references for the SDK',
      },
    },
    {
      id: 't5',
      text: 'Check the sample agreement before signing',
      source: 'admin',
      createdAt: hoursAgo(12),
      dueAt: later(1),
      status: 'open',
      media: { kind: 'pdf', uri: PDF, title: 'Sample agreement', pages: 1 },
    },
    {
      id: 't6',
      text: 'Book the dentist appointment',
      source: 'health',
      createdAt: hoursAgo(20),
      dueAt: today,
      status: 'open',
    },
    {
      id: 't7',
      text: 'Pick up the parcel from the locker',
      source: 'home',
      createdAt: hoursAgo(26),
      status: 'done',
      media: { kind: 'image', uri: 'https://picsum.photos/seed/parcel/1200/675', alt: 'Parcel locker' },
    },
    {
      id: 't8',
      text: 'Renew the domain registration',
      source: 'admin',
      createdAt: hoursAgo(30),
      status: 'snoozed',
    },
    {
      id: 't9',
      text: "Archive last month's receipts",
      source: 'admin',
      createdAt: hoursAgo(36),
      status: 'skipped',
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
    image: { kind: 'image' as const, uri: `https://picsum.photos/seed/${id}/1200/675`, alt: 'New image' },
    video: { kind: 'video' as const, uri: VIDEO, label: 'New video' },
    link: {
      kind: 'link' as const,
      url: 'https://docs.expo.dev/',
      domain: 'docs.expo.dev',
      title: 'Expo documentation',
      description: 'Guides and API references for the SDK',
    },
    pdf: { kind: 'pdf' as const, uri: PDF, title: 'Sample document', pages: 1 },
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
