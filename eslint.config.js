import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import { importX } from 'eslint-plugin-import-x'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'
import ts from 'typescript-eslint'

const unusedVarsOptions = {
  argsIgnorePattern: '^_',
  varsIgnorePattern: '^_',
  destructuredArrayIgnorePattern: '^_',
  caughtErrorsIgnorePattern: '^_'
}

export default ts.config(
  {
    ignores: [
      '.svelte-kit/',
      '.vercel/',
      'build/',
      'coverage/',
      'node_modules/',
      'static/',
      '.seo-reports/',
      'bundle-analysis.html'
    ]
  },
  js.configs.recommended,
  ...svelte.configs.recommended,
  prettier,
  ...svelte.configs.prettier,
  {
    plugins: {
      '@typescript-eslint': ts.plugin,
      'import-x': importX
    },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      // eslint:recommended의 no-unused-vars 대신 TypeScript 인식 버전을 사용
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', unusedVarsOptions],
      '@typescript-eslint/no-explicit-any': 'warn',

      // Import ordering and organization
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          // `#lib/*`와 `$app/*` 별칭은 기존 코드처럼 상대 경로 import 뒤의 마지막 묶음에 둔다
          pathGroups: [{ pattern: '{#lib,$app,$env}/**', group: 'unknown', position: 'after' }],
          pathGroupsExcludedImportTypes: [],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true
          }
        }
      ],
      'import-x/no-duplicates': 'error',
      'import-x/newline-after-import': 'error',

      // General code quality rules
      'no-console': 'warn',
      'no-debugger': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-arrow-callback': 'error'
    }
  },
  {
    files: ['**/*.{js,cjs,mjs,ts}'],
    languageOptions: { parser: ts.parser }
  },
  {
    files: ['**/*.svelte'],
    languageOptions: {
      parserOptions: {
        parser: ts.parser,
        extraFileExtensions: ['.svelte']
      }
    },
    rules: {
      // Allow unused vars in Svelte files for props that might be used in markup
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ...unusedVarsOptions, varsIgnorePattern: '^_|^\\$\\$' }
      ],
      'svelte/no-at-html-tags': 'warn',
      // eslint-plugin-svelte 3에서 recommended에 새로 들어온 규칙들.
      // 이 사이트는 base path가 없어 resolve()가 아무것도 바꾸지 않으므로 끈다.
      'svelte/no-navigation-without-resolve': 'off',
      // each 블록 key 추가는 렌더링 동작을 바꿀 수 있어 별도 작업으로 미루고 경고로 둔다.
      'svelte/require-each-key': 'warn',
      'svelte/no-target-blank': 'error'
    }
  },
  {
    files: ['scripts/**/*', '*.config.js', '*.config.cjs', '*.config.ts'],
    rules: {
      'no-console': 'off'
    }
  }
)
