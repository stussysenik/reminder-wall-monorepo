import type { MediaKind } from '@wall/db/domain'
import { Button, Text, XStack } from 'tamagui'

const kinds: { key: MediaKind | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'image', label: 'Image' },
  { key: 'video', label: 'Video' },
  { key: 'link', label: 'Link' },
  { key: 'pdf', label: 'PDF' },
]

export interface MediaFilterRowProps {
  filter: MediaKind | null
  counts: Record<MediaKind | 'all', number>
  onSelect: (kind: MediaKind | null) => void
}

export function MediaFilterRow({ filter, counts, onSelect }: MediaFilterRowProps) {
  return (
    <XStack gap="$3" flexWrap="wrap" alignItems="center" testID="media-filter-row">
      <Text fontSize={11} fontWeight="700" color="$muted" testID="filter-label">
        Filter
      </Text>
      {kinds.map(({ key, label }) => {
        const active = (filter ?? 'all') === key
        return (
          <Button
            key={key}
            testID={`media-${key}`}
            onPress={() => onSelect(key === 'all' ? null : key)}
            backgroundColor="transparent"
            borderWidth={0}
            padding={0}
            cursor="pointer"
          >
            <Text
              fontSize={11}
              fontWeight="600"
              color={active ? '$accent' : '$muted'}
              textDecorationLine={active ? 'underline' : 'none'}
            >
              {label} {counts[key]}
            </Text>
          </Button>
        )
      })}
    </XStack>
  )
}
