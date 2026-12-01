/**
 * ESLint configuration for NestJS API.
 * TODO: Add @typescript-eslint parser and rules as needed.
 */
const baseConfig = require('@booking-platform/config/eslint/base');

module.exports = [
  {
    ignores: ['dist/**', 'node_modules/**'],
    rules: {
      ...baseConfig.rules,
    },
  },
];

