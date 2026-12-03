import js from '@eslint/js';
import ts from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default [
  { ignores: ['dist/**', '.astro/**', 'node_modules/**', 'artifacts/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  { languageOptions: { globals: { process: 'readonly', console: 'readonly', document: 'readonly', window: 'readonly', localStorage: 'readonly', matchMedia: 'readonly', URL: 'readonly', fetch: 'readonly', navigator: 'readonly', HTMLElement: 'readonly', HTMLSelectElement: 'readonly', HTMLButtonElement: 'readonly', Request: 'readonly', Response: 'readonly', setTimeout: 'readonly' } } },
  { files: ['**/*.astro'], languageOptions: { parserOptions: { parser: ts.parser } } },
];
