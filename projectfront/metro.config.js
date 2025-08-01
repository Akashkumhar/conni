const { getDefaultConfig } = require('expo/metro-config');

module.exports = (() => {
  const config = getDefaultConfig(__dirname);

  // Add support for .cjs files if needed
  config.resolver.sourceExts.push('cjs');

  return config;
})();