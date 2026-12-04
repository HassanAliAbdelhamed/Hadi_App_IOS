// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", "ios/Pods/**", "ios/build/**"],
  },
  {
    files: ['__tests__/**/*.test.js'],
    languageOptions: {
      globals: { jest: 'readonly', test: 'readonly', expect: 'readonly', beforeEach: 'readonly' },
    },
  }
]);
