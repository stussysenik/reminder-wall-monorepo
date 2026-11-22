import { isToday, type Media, type Status, type Task } from '@wall/db/domain'
import type { ReactNode } from 'react'
import { Button, Separator, Text, View, XStack } from 'tamagui'

import { MediaView } from './media-view'

export interface WallCardProps {
  task: Task
  onStatus?: (id: string, status: Status) => void
  onEdit?: (id: string) => void
  onOpen?: (media: Media) => void
  mediaPreview?: (media: Media) => ReactNode
}

const statusColor: Record<Status, string> = {
  open: '$muted',
  done: '$done',
  snoozed: '$later',
  skipped: '$muted',
}

function relativeTime(iso: string): string {
  const hours = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000))
  if (hours < 1) return 'now'
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

const bareButton = {
  backgroundColor: 'transparent' as const,
  borderWidth: 0,
  padding: 0,
}

const actions: { label: string; status: Status }[] = [
  { label: 'Done', status: 'done' },
  { label: 'Snooze', status: 'snoozed' },
  { label: 'Skip', status: 'skipped' },
]

export function WallCard({ task, onStatus, onEdit, onOpen, mediaPreview }: WallCardProps) {
  return (
    <View padding="$4" backgroundColor="$surface" testID={`card-${task.id}`}>
      <XStack alignItems="center" gap="$2">
        <View
          width={28}
          height={28}
          borderRadius={999}
          backgroundColor="$subtle"
          alignItems="center"
          justifyContent="center"
        >
          <Text color="$muted" fontWeight="700" fontSize="$1">
            {task.source.slice(0, 1).toUpperCase()}
          </Text>
        </View>
        <XStack flex={1} alignItems="center" gap="$2">
          <Text fontWeight="700" fontSize="$2">{task.source}</Text>
          <Text color="$muted" fontSize="$1">{relativeTime(task.createdAt)}</Text>
          {task.status !== 'open' && (
            <Text color={statusColor[task.status]} fontSize={11} textTransform="uppercase">
              {task.status}
            </Text>
          )}
        </XStack>
        {onEdit ? (
          <Button {...bareButton} cursor="pointer" onPress={() => onEdit(task.id)} testID={`edit-${task.id}`}>
            <Text color="$accent" fontSize="$1">Edit</Text>
          </Button>
        ) : (
          <Text color="$accent" fontSize="$1">Edit</Text>
        )}
      </XStack>

      <Text
        fontSize="$2"
        marginTop="$2"
        color={task.status === 'done' ? '$muted' : '$text'}
        textDecorationLine={task.status === 'done' ? 'line-through' : 'none'}
        testID={`text-${task.id}`}
      >
        {task.text}
      </Text>

      {task.dueAt && (
        <Text color="$muted" fontSize="$1" marginTop="$1">
          {isToday(task.dueAt) ? 'Today' : task.dueAt}
        </Text>
      )}

      {task.media && (
        <MediaView
          media={task.media}
          onOpen={onOpen}
          testID={`media-${task.id}`}
          preview={mediaPreview?.(task.media)}
        />
      )}

      <Separator marginTop="$3" />

      <XStack gap="$4" marginTop="$3" alignItems="center">
        {actions.map((action) => {
          const color = task.status === action.status ? statusColor[action.status] : '$muted'
          return onStatus ? (
            <Button
              key={action.label}
              {...bareButton}
              cursor="pointer"
              onPress={() => onStatus(task.id, action.status)}
              testID={`${action.status}-${task.id}`}
            >
              <Text color={color} fontWeight="600" fontSize="$1">{action.label}</Text>
            </Button>
          ) : (
            <Text key={action.label} color={color} fontWeight="600" fontSize="$1">
              {action.label}
            </Text>
          )
        })}
        {task.status !== 'open' && onStatus && (
          <Button
            {...bareButton}
            cursor="pointer"
            onPress={() => onStatus(task.id, 'open')}
            testID={`restore-${task.id}`}
          >
            <Text color="$muted" fontWeight="600" fontSize="$1">Restore</Text>
          </Button>
        )}
      </XStack>
    </View>
  )
}
