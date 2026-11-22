import { describe, expect, it } from 'vitest'

import { mediaTarget } from './domain'

describe('mediaTarget', () => {
  it('uses url for links and uri for images, video and files', () => {
    expect(
      mediaTarget({
        kind: 'link',
        url: 'https://www.nngroup.com/articles/ten-usability-heuristics/',
        domain: 'nngroup.com',
        title: 'Heuristics',
        description: '',
      }),
    ).toBe('https://www.nngroup.com/articles/ten-usability-heuristics/')
    expect(mediaTarget({ kind: 'image', uri: 'https://example.com/a.jpg', alt: 'A' })).toBe(
      'https://example.com/a.jpg',
    )
    expect(mediaTarget({ kind: 'video', uri: 'https://example.com/a.mp4', label: 'A' })).toBe(
      'https://example.com/a.mp4',
    )
    expect(mediaTarget({ kind: 'pdf', uri: 'https://example.com/a.pdf', title: 'A', pages: 2 })).toBe(
      'https://example.com/a.pdf',
    )
  })
})
