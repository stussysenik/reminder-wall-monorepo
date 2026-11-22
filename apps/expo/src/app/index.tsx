import { mediaCounts, resolveApiBaseUrl, tabCounts, useWall, visibleTasks } from '@wall/app'
import { mediaTarget, type Media, type Status, type Tab, type Task } from '@wall/db/domain'
import { MediaFilterRow, WallCard } from '@wall/ui'
import { useState } from 'react'
import { Linking, ScrollView } from 'react-native'
import { Button, Separator, Text, TextArea, XStack, YStack } from 'tamagui'

import { Composer } from '../composer'

// Static reference so Metro inlines it at build time; the standalone Hono server is the dev default.
const API_BASE_URL = resolveApiBaseUrl(
  process.env.EXPO_PUBLIC_API_BASE_URL,
  'http://localhost:8787',
)

const tabs: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'done', label: 'Done' },
]

function EditRow({
  task,
  onSave,
  onCancel,
}: {
  task: Task
  onSave: (text: string) => void
  onCancel: () => void
}) {
  const [value, setValue] = useState(task.text)
  return (
    <YStack padding="$4" gap="$2">
      <TextArea
        testID={`edit-input-${task.id}`}
        value={value}
        onChangeText={setValue}
        maxLength={280}
        minHeight={44}
        backgroundColor="$surface"
        borderWidth={1}
        borderColor="$hairline"
        padding="$2"
        fontSize="$2"
      />
      <XStack gap="$4" justifyContent="flex-end">
        <Button
          testID={`edit-cancel-${task.id}`}
          onPress={onCancel}
          backgroundColor="transparent"
          borderWidth={0}
          padding={0}
          cursor="pointer"
        >
          <Text fontSize="$1" color="$muted">Cancel</Text>
        </Button>
        <Button
          testID={`edit-save-${task.id}`}
          onPress={() => onSave(value.trim())}
          disabled={value.trim().length === 0}
          backgroundColor="$text"
          borderRadius={999}
          paddingHorizontal="$4"
          paddingVertical="$2"
          cursor="pointer"
        >
          <Text fontSize="$1" color="$bg" fontWeight="700">Save</Text>
        </Button>
      </XStack>
    </YStack>
  )
}

export default function WallScreen() {
  const { state, loading, saving, error, add, setStatus, edit, refresh, setTab, setMediaFilter } =
    useWall({ baseUrl: API_BASE_URL })
  const [editingId, setEditingId] = useState<string | null>(null)
  const cards = visibleTasks(state)
  const counts = tabCounts(state)
  const kindCounts = mediaCounts(state)

  function handleStatus(id: string, status: Status) {
    const current = state.tasks.find((task) => task.id === id)
    const next = status === 'done' && current?.status === 'done' ? 'open' : status
    void setStatus(id, next)
  }

  function handleSave(id: string, text: string) {
    if (!text) return
    void edit(id, text)
    setEditingId(null)
  }

  function handleOpen(media: Media) {
    void Linking.openURL(mediaTarget(media))
  }

  return (
    <YStack flex={1} backgroundColor="$bg" testID="wall-screen">
      <ScrollView>
        <YStack maxWidth={600} width="100%" alignSelf="center" padding="$4">
          <XStack alignItems="center" justifyContent="space-between" marginBottom="$3">
            <Text fontSize="$4" fontWeight="600">Reminder Wall</Text>
            <Button
              testID="refresh"
              onPress={refresh}
              backgroundColor="transparent"
              borderWidth={0}
              padding={0}
              cursor="pointer"
            >
              <Text fontSize="$1" color="$accent">Refresh</Text>
            </Button>
          </XStack>

          <Composer onAdd={add} saving={saving} />
          <Separator marginBottom="$2" />

          <XStack gap="$4" marginBottom="$2" marginTop="$2">
            {tabs.map((tab) => (
              <Button
                key={tab.key}
                backgroundColor="transparent"
                borderWidth={0}
                padding={0}
                cursor="pointer"
                onPress={() => setTab(tab.key)}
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
          <XStack marginBottom="$2" marginTop="$1">
            <MediaFilterRow filter={state.mediaFilter} counts={kindCounts} onSelect={setMediaFilter} />
          </XStack>
          <Separator marginBottom="$2" />

          {loading && <Text color="$muted">Loading reminders…</Text>}
          {error && <Text color="$muted" testID="error" marginBottom="$2">{error}</Text>}
          {!loading && !error && cards.length === 0 && (
            <Text color="$muted">No reminders in this view</Text>
          )}

          {cards.map((task) => (
            <YStack key={task.id}>
              {editingId === task.id ? (
                <EditRow
                  task={task}
                  onSave={(text) => handleSave(task.id, text)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <WallCard
                  task={task}
                  onOpen={handleOpen}
                  onStatus={handleStatus}
                  onEdit={setEditingId}
                />
              )}
              <Separator />
            </YStack>
          ))}
        </YStack>
      </ScrollView>
    </YStack>
  )
}
