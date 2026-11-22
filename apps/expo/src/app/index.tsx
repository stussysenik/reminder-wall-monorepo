import type { Task } from '@wall/db/domain'
import { WallCard } from '@wall/ui'
import { ScrollView } from 'react-native'
import { YStack } from 'tamagui'

// Task 8 shell proof: the shared card on the real Expo surface. Task 9 swaps these fixtures for the Hono contract.
const preview: Task[] = [
  {
    id: 'preview-1',
    text: 'Review the handoff notes before the Friday sync',
    source: 'Work',
    createdAt: '2026-11-22T09:00:00.000Z',
    dueAt: '2026-11-22',
    status: 'open',
  },
  {
    id: 'preview-2',
    text: 'Queue the next set of reminders',
    source: 'Personal',
    createdAt: '2026-11-22T08:00:00.000Z',
    status: 'snoozed',
  },
]

export default function WallScreen() {
  return (
    <YStack flex={1} backgroundColor="$bg">
      <ScrollView>
        <YStack gap="$3" padding="$4">
          {preview.map((task) => (
            <WallCard key={task.id} task={task} />
          ))}
        </YStack>
      </ScrollView>
    </YStack>
  )
}
