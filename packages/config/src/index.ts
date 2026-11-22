import { createFont, createTamagui, createTokens, isWeb } from 'tamagui'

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

const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const
const radius = { sm: 2, md: 6, lg: 12, pill: 999 } as const

const font = createFont({
  family: isWeb
    ? '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    : 'System',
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
