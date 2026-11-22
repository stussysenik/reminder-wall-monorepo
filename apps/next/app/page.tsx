'use client'

import { useWall, visibleTasks, tabCounts } from '@wall/app'
import type { Media, Tab } from '@wall/db/domain'
import { WallCard } from '@wall/ui'
import { Button, Separator, Text, View, XStack } from 'tamagui'

const tabs: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'done', label: 'Done' },
]

function webPreview(media: Media) {
  switch (media.kind) {
    case 'image':
      return (
        <img
          src={media.uri}
          alt={media.alt}
          className="w-full aspect-video object-cover"
          style={{ backgroundColor: '#F7F9F9' }}
        />
      )
    case 'video':
      return (
        <video
          src={media.uri}
          controls
          playsInline
          className="w-full aspect-video object-cover"
          style={{ backgroundColor: '#000000' }}
        />
      )
    default:
      return null
  }
}

export default function Home() {
  const { state, dispatch, loading, error } = useWall()
  const cards = visibleTasks(state)
  const counts = tabCounts(state)

  return (
    <main className="mx-auto max-w-[600px] px-4 py-6">
      <XStack alignItems="center" justifyContent="space-between" marginBottom="$3">
        <Text fontSize="$4" fontWeight="600">Reminder Wall</Text>
        <Text color="$muted" fontSize="$1">Local-first</Text>
      </XStack>

      <XStack gap="$4" marginBottom="$2">
        {tabs.map((tab) => (
          <Button
            key={tab.key}
            backgroundColor="transparent"
            borderWidth={0}
            padding={0}
            cursor="pointer"
            onPress={() => dispatch({ type: 'tab', tab: tab.key })}
            testID={`tab-${tab.key}`}
          >
            <Text
              fontWeight="600"
              fontSize="$1"
              color={state.tab === tab.key ? '$accent' : '$muted'}
            >
              {tab.label} {counts[tab.key]}
            </Text>
          </Button>
        ))}
      </XStack>
      <Separator marginBottom="$2" />

      {loading && <Text color="$muted">Loading reminders…</Text>}
      {error && <Text color="$muted">Unable to load reminders — {error}</Text>}
      {!loading && !error && cards.length === 0 && (
        <Text color="$muted">No reminders in this view</Text>
      )}

      <View>
        {cards.map((task) => (
          <View key={task.id}>
            <WallCard task={task} mediaPreview={webPreview} />
            <Separator />
          </View>
        ))}
      </View>
    </main>
  )
}
