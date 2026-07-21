import type { Config } from 'tailwindcss';
import uiPreset from '@learnverse/ui/tailwind-preset';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  presets: [uiPreset],
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config;
