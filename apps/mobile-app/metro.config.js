/**
 * Metro bundler configuration for Mobile App with NativeWind v4 support.
 * TODO: Configure monorepo watchFolders if needed for workspace packages.
 */
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });

