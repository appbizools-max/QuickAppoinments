/**
 * ESLint configuration for Next.js Admin Panel.
 * TODO: Extend with eslint-config-next flat rules in Phase 2.
 */
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const baseConfig = require('@booking-platform/config/eslint/base');

const eslintConfig = [
  {
    ignores: ['.next/**', 'node_modules/**'],
    rules: {
      ...baseConfig.rules,
    },
  },
];

export default eslintConfig;
