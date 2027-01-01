const { defineConfig, globalIgnores } = require('eslint/config');
const eslint = require('@eslint/js');
const prettier = require('eslint-config-prettier/flat');
const globals = require('globals');
const tseslint = require('typescript-eslint');
const { default: refinedTypescript, plugins } = require('./eslint.refined.mjs');

module.exports = defineConfig(
  globalIgnores(['lib', 'coverage']),
  { plugins },
  ...refinedTypescript,
  eslint.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
  },
  prettier,
);
