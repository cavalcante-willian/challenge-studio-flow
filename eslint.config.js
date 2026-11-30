// ESLint — análise do que o código FAZ e de onde ele mora.
//
// Formatação NÃO é papel do lint: layout é do `.editorconfig` e estilo é do `.prettierrc`.
// Por isso não há aqui `indent`, `quotes`, `semi`, `comma-dangle` nem o plugin do Prettier.
// Cada regra abaixo transforma uma convenção em erro: o que a revisão não precisa mais
// lembrar.
import js from '@eslint/js';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tsEslint from 'typescript-eslint';

import { legacyEntries, toGlob } from './scripts/legacyIgnore.mjs';

const CODE = ['**/*.{ts,tsx}'];
const TESTS = ['tests/**/*.{ts,tsx}', 'src/**/__tests__/**/*.{ts,tsx}', 'src/test/**/*.{ts,tsx}'];
const TOOLING = ['*.config.js', 'scripts/**/*.{js,mjs}'];

export default tsEslint.config(
  // Saída de build e ferramentaria local. Cada ferramenta tem a sua lista de ignorados e
  // `scripts/checkIgnores.mjs` falha se alguma divergir desta.
  {
    ignores: ['node_modules', 'dist', 'coverage', 'playwright-report', 'test-results', 'tools'],
  },

  // O código herdado do projeto original (`.legacyignore`) fica só como referência.
  { ignores: legacyEntries().map(toGlob) },

  // Supressão: pontual e justificada. Uma diretiva que não suprime nada falha o lint.
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },

  // ── Código da aplicação e dos testes: com tipos ────────────────────────────
  {
    files: CODE,
    extends: [
      js.configs.recommended,
      ...tsEslint.configs.recommendedTypeChecked,
      jsxA11y.flatConfigs.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      // `projectService` é o que dá ao `no-floating-promises` acesso aos tipos.
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: {
      import: importPlugin,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,

      // No máximo um condicional ou laço por função: o resto é tabela, tipo ou combinador.
      complexity: ['error', 2],
      'no-restricted-syntax': [
        'error',
        { selector: 'SwitchStatement', message: 'switch é proibido: use uma tabela de decisão.' },
      ],

      // Imports absolutos pelo alias `@/` e exports nomeados.
      // (`import/no-relative-parent-imports` não serve: sem resolvedor ela não acusa nada.)
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*', '../../*', '../../../*'],
              message: 'Use o alias @/ (imports absolutos).',
            },
          ],
        },
      ],
      'import/no-default-export': 'error',
      'import/no-duplicates': 'error',
      'import/no-self-import': 'error',
      'import/no-relative-packages': 'error',
      'import/no-useless-path-segments': ['error', { noUselessIndex: true }],
      'import/no-empty-named-blocks': 'error',
      'import/no-extraneous-dependencies': 'error',
      'import/no-import-module-exports': 'error',
      'import/consistent-type-specifier-style': ['error', 'prefer-inline'],
      'import/newline-after-import': 'error',

      // Toda promessa tem dono: sem `await`, `.catch` ou retorno, o erro some em silêncio.
      // Exige lint com tipos.
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',

      // Todo export declara o retorno (um componente declara `: ReactElement`);
      // sem `any`, sem `!`.
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/consistent-type-definitions': 'off',

      // Nada cala o compilador sem explicar por quê.
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-expect-error': 'allow-with-description',
          minimumDescriptionLength: 10,
        },
      ],

      // `console` só no adaptador de log (override abaixo): o resto do código usa a porta.
      'no-console': 'error',
      'no-alert': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }],

      // React: regras dos hooks e Fast Refresh.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
    },
  },

  // O único lugar autorizado a usar `console`.
  {
    files: ['src/infrastructure/log/**/*.{ts,tsx}'],
    rules: { 'no-console': 'off' },
  },

  // ── Testes: as mesmas regras, com o que o teste precisa ────────────────────
  {
    files: TESTS,
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // Um teste declara o que verifica, não o tipo de retorno de cada auxiliar.
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      // O `render` do Testing Library e as fábricas ficam ao lado dos testes.
      'react-refresh/only-export-components': 'off',
    },
  },

  // O Vite exige `export default` na configuração.
  {
    files: ['*.config.ts'],
    languageOptions: { globals: globals.node },
    rules: { 'import/no-default-export': 'off', 'no-console': 'off' },
  },

  // ── Ferramentaria em JavaScript (config e scripts): sem tipos ──────────────
  {
    files: TOOLING,
    extends: [js.configs.recommended, tsEslint.configs.disableTypeChecked],
    languageOptions: { ecmaVersion: 2022, globals: globals.node },
    rules: { 'no-console': 'off' },
  },
);
