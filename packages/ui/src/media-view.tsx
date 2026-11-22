import type { Media } from '@wall/db/domain'
import type { ReactNode } from 'react'
import { Button, Text, View } from 'tamagui'

export interface MediaViewProps {
  media: Media
  onOpen?: (media: Media) => void
  testID?: string
  // Platform app injects a real preview (DOM img/video on web, expo modules on native).
  preview?: ReactNode
}

interface MediaInfo {
  kind: string
  title: string
  detail: string
  extra?: string
  cta: string
}

function describe(media: Media): MediaInfo {
  switch (media.kind) {
    case 'image':
      return { kind: 'IMAGE', title: media.alt, detail: 'Image', cta: 'Open image' }
    case 'video':
      return { kind: 'VIDEO', title: media.label, detail: 'Video', cta: 'Play video' }
    case 'link':
      return {
        kind: 'LINK',
        title: media.title,
        detail: media.domain,
        extra: media.description,
        cta: 'Open link',
      }
    case 'pdf':
      return { kind: 'PDF', title: media.title, detail: `${media.pages} page`, cta: 'Open file' }
  }
}

export function MediaView({ media, onOpen, testID, preview }: MediaViewProps) {
  const info = describe(media)
  const isFile = media.kind === 'link' || media.kind === 'pdf'
  return (
    <View marginTop="$3" gap="$2">
      <Text color="$muted" fontSize={11} letterSpacing={0.5}>
        {info.kind}
      </Text>
      <Button
        width="100%"
        onPress={onOpen ? () => onOpen(media) : undefined}
        backgroundColor="$subtle"
        borderWidth={isFile ? 1 : 0}
        borderColor="$hairline"
        borderRadius="$md"
        overflow="hidden"
        padding={isFile ? '$3' : 0}
        cursor="pointer"
        testID={testID}
        accessibilityLabel={`${info.kind}: ${info.title}`}
      >
        {preview ??
          (!isFile && (
            <View height={140} alignItems="center" justifyContent="center" padding="$3">
              <Text fontWeight="600" color="$text" textAlign="center">
                {info.title}
              </Text>
              <Text color="$muted" fontSize="$1" marginTop="$1">
                {info.detail}
              </Text>
            </View>
          ))}
        {isFile && (
          <View marginTop="$2" gap="$1">
            {info.extra && <Text color="$muted" fontSize="$1">{info.extra}</Text>}
            <Text color="$accent" fontSize="$1" fontWeight="600">
              {info.cta}
            </Text>
          </View>
        )}
      </Button>
    </View>
  )
}
