/**
 * Shared ESLint base configuration.
 * TODO: Extend with workspace-wide TypeScript and Prettier lint rules.
 */
module.exports = {
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
};

