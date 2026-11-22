import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [presetWind3()],
  content: {
    pipeline: {
      include: [/\.(tsx|ts|jsx|js|mdx?)($|\?)/],
    },
  },
})
