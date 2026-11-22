'use client'

import { config } from '@wall/config'
import { useServerInsertedHTML } from 'next/navigation'
import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { TamaguiProvider } from 'tamagui'

export function Providers({ children }: { children: ReactNode }) {
  // react-native-web styles must be injected on the server for the first paint.
  useServerInsertedHTML(() => {
    const sheet = (StyleSheet as unknown as { getSheet(): { id: string; textContent: string } }).getSheet()
    return <style dangerouslySetInnerHTML={{ __html: sheet.textContent }} id={sheet.id} />
  })

  return (
    <TamaguiProvider config={config} defaultTheme="light">
      {children}
    </TamaguiProvider>
  )
}
