'use client'

import { Text, View } from 'tamagui'

export default function Home() {
  return (
    <main className="mx-auto max-w-[600px] px-4 py-6">
      <View gap="$3">
        <Text fontSize="$4" fontWeight="600">
          Reminder Wall
        </Text>
        <Text color="$muted">Cross-platform shell</Text>
      </View>
    </main>
  )
}
