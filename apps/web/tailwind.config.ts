import sharedPreset from '@english-learning/config/tailwind.preset';
import type { Config } from 'tailwindcss';

const config: Config = {
  presets: [sharedPreset],
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}', '../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
