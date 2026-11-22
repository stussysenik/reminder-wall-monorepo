import { Platform } from 'react-native'
import { createFont, createTamagui, createTokens } from 'tamagui'

// One home for the web font stack: Expo web has no react-native-web global CSS,
// so the app root inherits this; Tamagui's own --f-family var stays empty on web.
export const webFontFamily =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

// Light is the base surface; colour marks state only.
const color = {
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  subtle: '#F7F9F9',
  text: '#0F1419',
  muted: '#536471',
  hairline: '#EFF3F4',
  accent: '#1D9BF0',
  accentSoft: '#E8F5FD',
  done: '#00BA7C',
  later: '#FFD400',
} as const

// Numeric aliases back the $1–$5 spacing used across shared UI.
const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const
const radius = { 1: 2, 2: 6, 3: 12, sm: 2, md: 6, lg: 12, pill: 999 } as const

const font = createFont({
  // Runtime OS, not tamagui's build-time isWeb — Expo web exports evaluate the config with isWeb false.
  family: Platform.OS === 'web' ? webFontFamily : 'System',
  size: { 1: 12, 2: 14, 3: 15, 4: 20 },
  lineHeight: { 1: 16, 2: 20, 3: 22, 4: 28 },
  weight: { 1: '400', 2: '600' },
})

export const tokens = createTokens({
  color,
  space,
  size: { ...space },
  radius,
  zIndex: { 0: 0, 1: 100, 2: 200 },
})

export const config = createTamagui({
  fonts: { body: font, heading: font },
  tokens,
  themes: {
    light: {
      background: color.bg,
      color: color.text,
      borderColor: color.hairline,
      shadowColor: color.hairline,
      ...color,
    },
  },
  media: {
    sm: { maxWidth: 860 },
    gtSm: { minWidth: 861 },
  },
})

export type AppConfig = typeof config

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppConfig {}
}

export default config
