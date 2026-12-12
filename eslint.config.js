// Apply Expo lint rules while excluding local cache and GitHub tooling files.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
module.exports = defineConfig([expoConfig, { ignores: ['.cache/**', '.github/**'] }]);
