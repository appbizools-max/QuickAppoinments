/**
 * Babel configuration for Mobile App (Expo + NativeWind v4).
 * TODO: Add react-native-reanimated plugin if animations are added in Phase 2.
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};

