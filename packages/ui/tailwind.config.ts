import sharedPreset from '@english-learning/config/tailwind.preset';
import type { Config } from 'tailwindcss';

const config: Config = {
  presets: [sharedPreset],
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
};

export default config;
