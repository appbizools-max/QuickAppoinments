/**
 * Tailwind CSS configuration for Admin Panel.
 * Extends shared workspace preset.
 * TODO: Customize admin theme colors and component tokens as needed.
 */
import type { Config } from 'tailwindcss';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const sharedPreset = require('@booking-platform/config/tailwind/preset');

const config: Config = {
  presets: [sharedPreset],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;

