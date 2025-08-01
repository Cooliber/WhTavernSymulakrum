/**
* ESLint flat config
* - Adds proper parsing for Vue SFCs and TypeScript (.ts/.mts), fixing "Unexpected token <" and TS parsing errors
* - Ignores coverage and heavy directories
* - Keeps only critical rules to avoid noisy CI
*/
import tsParser from '@typescript-eslint/parser'
import vueParser from 'vue-eslint-parser'

export default [
 // Global ignores
 {
   ignores: [
     '**/dist/**',
     '**/node_modules/**',
     '**/coverage/**',
     '**/data/**',
     '**/public/**',
     '**/scripts/**',
     '**/*.config.js'
   ]
 },

 // Vue Single File Components
 {
   files: ['**/*.vue'],
   languageOptions: {
     parser: vueParser,
     parserOptions: {
       // Use TS parser inside <script lang="ts">
       parser: tsParser,
       ecmaVersion: 'latest',
       sourceType: 'module',
       extraFileExtensions: ['.vue']
     }
   },
   rules: {
     // Keep rules minimal to avoid blocking CI; parsing is the key fix
   }
 },

 // TS/JS files (including ESM/CJS variants)
 {
   files: ['**/*.{ts,tsx,mts,cts,js,mjs,cjs}'],
   languageOptions: {
     parser: tsParser,
     ecmaVersion: 'latest',
     sourceType: 'module'
   },
   rules: {
     // Critical-only rules that would break builds
     'no-dupe-keys': 'error',
     'no-unreachable': 'error',
     'no-const-assign': 'error',
     'no-redeclare': 'error',

     // Non-blocking rules turned off
     'no-unused-vars': 'off',
     'no-undef': 'off',
     'no-useless-escape': 'off'
   }
 }
]
