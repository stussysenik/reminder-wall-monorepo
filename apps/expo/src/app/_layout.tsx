import { config, webFontFamily } from '@wall/config'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Platform, View, type ViewStyle } from 'react-native'
import { TamaguiProvider } from 'tamagui'

// RNW inherits font-family from any view; RN's ViewStyle type omits it.
const rootStyle = {
  flex: 1,
  ...(Platform.OS === 'web' ? { fontFamily: webFontFamily } : {}),
} satisfies ViewStyle & { fontFamily?: string }

export default function RootLayout() {
  return (
    <TamaguiProvider config={config} defaultTheme="light">
      <View style={rootStyle}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ title: 'Reminder Wall' }} />
      </View>
    </TamaguiProvider>
  )
}
