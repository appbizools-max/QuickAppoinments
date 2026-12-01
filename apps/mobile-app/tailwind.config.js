/**
 * Tailwind CSS configuration for Mobile App (NativeWind).
 * TODO: Customize mobile theme tokens in Phase 2.
 */
const sharedPreset = require('@booking-platform/config/tailwind/preset');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('nativewind/preset'), sharedPreset],
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};

