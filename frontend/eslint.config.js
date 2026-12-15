// Load JavaScript's recommended ESLint rules.
import js from '@eslint/js'
// Load browser and Node global-name definitions.
import globals from 'globals'
// Load React Hooks lint rules.
import reactHooks from 'eslint-plugin-react-hooks'
// Load React Fast Refresh lint rules.
import reactRefresh from 'eslint-plugin-react-refresh'
// Load TypeScript-aware ESLint configuration helpers.
import tseslint from 'typescript-eslint'
// Load ESLint's flat-config and ignored-file helpers.
import { defineConfig, globalIgnores } from 'eslint/config'

// Combine all TypeScript and JavaScript lint settings.
export default defineConfig([
  // Exclude generated build output from linting.
  globalIgnores(['dist']),
  {
    // Apply these rules only to TypeScript source files.
    files: ['**/*.{ts,tsx}'],
    // Enable JavaScript, TypeScript, Hooks, and React Refresh rule sets.
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    // Declare browser globals so ESLint recognizes DOM APIs.
    languageOptions: {
      globals: globals.browser,
    },
  },
])
