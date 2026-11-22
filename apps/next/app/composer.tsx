'use client'

import type { MediaKind } from '@wall/db/domain'
import { useState } from 'react'
import { Button, Text, TextArea, View, XStack, YStack } from 'tamagui'

const kinds: { label: string; value: MediaKind }[] = [
  { label: 'Image', value: 'image' },
  { label: 'Video', value: 'video' },
  { label: 'Link', value: 'link' },
  { label: 'PDF', value: 'pdf' },
]

export interface ComposerProps {
  onAdd: (input: { text: string; kind: MediaKind | null }) => void
  saving: boolean
}

export function Composer({ onAdd, saving }: ComposerProps) {
  const [text, setText] = useState('')
  const [kind, setKind] = useState<MediaKind | null>(null)
  const canAdd = text.trim().length > 0 && !saving

  function submit() {
    const value = text.trim()
    if (!value || saving) return
    onAdd({ text: value, kind })
    setText('')
    setKind(null)
  }

  return (
    <YStack padding="$4" borderBottomWidth={1} borderColor="$hairline">
      <XStack gap="$3" alignItems="flex-start">
        <View
          width={28}
          height={28}
          borderRadius={999}
          backgroundColor="$accent"
          alignItems="center"
          justifyContent="center"
        >
          <Text color="$bg" fontWeight="700" fontSize="$1">Y</Text>
        </View>
        <YStack flex={1} gap="$2">
          <TextArea
            testID="composer-input"
            value={text}
            onChangeText={setText}
            placeholder="What needs reminding?"
            placeholderTextColor="#536471"
            maxLength={280}
            minHeight={44}
            backgroundColor="transparent"
            borderWidth={0}
            padding={0}
            fontSize="$2"
            color="$text"
          />
          <XStack gap="$2" flexWrap="wrap" alignItems="center">
            <Text fontSize={11} fontWeight="600" color="$muted" testID="attach-label">
              Attach
            </Text>
            {kinds.map((item) => (
              <Button
                key={item.value}
                testID={`kind-${item.value}`}
                onPress={() => setKind((current) => (current === item.value ? null : item.value))}
                paddingHorizontal="$2"
                paddingVertical="$1"
                borderRadius="$2"
                borderWidth={1}
                borderColor={kind === item.value ? '$accent' : '$hairline'}
                backgroundColor={kind === item.value ? '$accentSoft' : 'transparent'}
                cursor="pointer"
              >
                <Text fontSize={11} color={kind === item.value ? '$accent' : '$muted'}>
                  {item.label}
                </Text>
              </Button>
            ))}
          </XStack>
          <XStack alignItems="center" justifyContent="space-between">
            <Text fontSize={11} color="$muted">{kind === null ? 'Text' : kind.toUpperCase()}</Text>
            <Button
              testID="composer-add"
              onPress={submit}
              disabled={!canAdd}
              opacity={canAdd ? 1 : 0.35}
              backgroundColor="$text"
              borderRadius={999}
              paddingHorizontal="$4"
              paddingVertical="$2"
              cursor="pointer"
            >
              <Text color="$bg" fontWeight="700" fontSize="$1">Add</Text>
            </Button>
          </XStack>
        </YStack>
      </XStack>
    </YStack>
  )
}
