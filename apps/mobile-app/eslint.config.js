/**
 * ESLint configuration for Mobile App.
 * TODO: Add React Native and Expo lint rules in Phase 2.
 */
const baseConfig = require('@booking-platform/config/eslint/base');

module.exports = [
  {
    ignores: ['.expo/**', 'node_modules/**'],
    rules: {
      ...baseConfig.rules,
    },
  },
];

