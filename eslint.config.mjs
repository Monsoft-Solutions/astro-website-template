import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import astroPlugin from 'eslint-plugin-astro';
import * as astroParser from 'astro-eslint-parser';
import { defineConfig, globalIgnores } from 'eslint/config';
import importX from 'eslint-plugin-import-x';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';

import { DEFAULT_COLOR } from './scripts/default-colors.mjs';

const INTERNAL_HREF_REGEX =
  /^\/(?!rss\.xml|sitemap-index\.xml|robots\.txt|favicon\.svg|apple-touch-icon\.png|api\/)[^"#?]*[^/#?]$/;

const DEFAULT_COLOR_MESSAGE =
  'Default Tailwind color names (blue-500, gray-200, etc.) are banned. Use design tokens (text-ink, bg-surface, text-link). See .claude/rules/styling.md.';

const PROJECT_CUSTOM_RULES = {
  'no-restricted-syntax': [
    'error',
    {
      selector: "TSTypeAliasDeclaration[id.name='Props']",
      message:
        'Component props must be declared with `interface Props { ... }`, not `type Props = ...`. See .claude/rules/conventions.md.',
    },
    {
      selector: `Literal[value=/${DEFAULT_COLOR.source}/]`,
      message: DEFAULT_COLOR_MESSAGE,
    },
    {
      selector: `TemplateElement[value.raw=/${DEFAULT_COLOR.source}/]`,
      message: DEFAULT_COLOR_MESSAGE,
    },
    {
      selector: `JSXAttribute[name.name='href'] Literal[value=/${INTERNAL_HREF_REGEX.source}/]`,
      message: 'Internal hrefs must end with `/`. See .claude/rules/conventions.md.',
    },
  ],
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: ['../*', '../../*', '../../../*', '../../../../*'],
          message:
            'Cross-boundary relative imports are banned. Use path aliases (@assets, @components, @layouts, @data, @utils, @styles, @schemas, @i18n, @explain). See .claude/rules/conventions.md.',
        },
      ],
    },
  ],
};

const UNICORN_DISABLES = {
  'unicorn/name-replacements': 'off',
  'unicorn/single-line-block-comment-style': 'off',
  'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
  'unicorn/max-nested-calls': 'off',
  'unicorn/consistent-boolean-name': 'off',
  'unicorn/consistent-compound-words': 'off',
  'unicorn/no-null': 'off',
  'unicorn/filename-case': 'off',
  'unicorn/prefer-module': 'off',
  'unicorn/no-array-for-each': 'off',
  'unicorn/no-array-callback-reference': 'off',
  'unicorn/prefer-top-level-await': 'off',
  'unicorn/no-useless-undefined': 'off',
  'unicorn/no-array-reduce': 'off',
  'unicorn/no-array-sort': 'off',
  'unicorn/prefer-string-replace-all': 'off',
  'unicorn/prefer-export-from': 'off',
  'unicorn/no-anonymous-default-export': 'off',
  'unicorn/prefer-node-protocol': 'error',
};

const SHARED_PROJECT_RULES = {
  ...PROJECT_CUSTOM_RULES,
  ...UNICORN_DISABLES,
  'no-console': ['error', { allow: ['warn', 'error'] }],

  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'with-single-extends' }],
  '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
  '@typescript-eslint/consistent-type-imports': [
    'error',
    { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
  ],
  '@typescript-eslint/no-unused-vars': [
    'error',
    { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
  ],

  'simple-import-sort/imports': 'error',
  'simple-import-sort/exports': 'error',
  'import-x/first': 'error',
  'import-x/newline-after-import': 'error',
  'import-x/no-duplicates': 'error',
  'import-x/no-useless-path-segments': 'error',
  'import-x/order': 'off',
  'import-x/no-unresolved': ['error', { ignore: ['^astro:', '^cloudflare:'] }],
};

export default defineConfig(
  globalIgnores([
    'dist/',
    '.astro/',
    '.cloudflare/',
    '.worktrees/',
    '.claude/worktrees/',
    '.design/',
    'node_modules/',
    'public/',
    'test-results/',
    'playwright-report/',
    'blob-report/',
    '.husky/_/',
    'pnpm-lock.yaml',
  ]),

  // ------------------------------------------------------------------
  // Type-aware lint for .ts files (full strictTypeChecked + stylisticTypeChecked).
  // ------------------------------------------------------------------
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
      unicorn.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      ...SHARED_PROJECT_RULES,
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true, allowBoolean: false, allowAny: false, allowNullish: false },
      ],
    },
  },

  // ------------------------------------------------------------------
  // Astro: recommended + jsx-a11y-strict; type-aware rules turned off because
  // astro-eslint-parser does not fully integrate with the type service.
  // ------------------------------------------------------------------
  ...astroPlugin.configs.recommended,
  ...astroPlugin.configs['jsx-a11y-strict'],

  {
    files: ['**/*.astro'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strict,
      tseslint.configs.stylistic,
      importX.flatConfigs.recommended,
      unicorn.configs.recommended,
      tseslint.configs.disableTypeChecked,
    ],
    languageOptions: {
      parser: astroParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.astro'],
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      ...SHARED_PROJECT_RULES,
      // A table that scrolls sideways has to take the focus, or the keyboard cannot scroll it.
      'astro/jsx-a11y/no-noninteractive-tabindex': ['error', { roles: ['region'], tags: [] }],
    },
  },

  // ------------------------------------------------------------------
  // JS / MJS / CJS — non-type-aware, no project rules inside config files.
  // ------------------------------------------------------------------
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [eslint.configs.recommended],
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'no-console': 'off',
    },
  },
);
