const fs = require('fs');
const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * `@boltearth/react-native-sdk` is a `file:` dependency symlinked outside this app root.
 * Watching the resolved path keeps Fast Refresh working when you edit the SDK repo.
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const projectRoot = __dirname;
const sdkLinked = path.resolve(projectRoot, 'node_modules/@boltearth/react-native-sdk');
const appNodeModules = path.resolve(projectRoot, 'node_modules');

let watchFolders = [];
try {
  watchFolders = [fs.realpathSync(sdkLinked)];
} catch {
  // Package not installed yet — default Metro config only.
}

/**
 * SDK JS lives under a `file:` path outside the app root. Default Metro resolution walks
 * `node_modules` upward from that file, so `@babel/runtime` (only in the app) fails during
 * "Bundle React Native code and images". Prefer the app's `node_modules` for all resolution.
 */
const config = {
  watchFolders,
  resolver: {
    nodeModulesPaths: [appNodeModules],
    disableHierarchicalLookup: true,
  },
};

module.exports = mergeConfig(getDefaultConfig(projectRoot), config);
