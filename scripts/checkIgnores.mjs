// Confere que as ferramentas ignoram a mesma saída de build.
// Cada ferramenta lê a sua lista, em formato próprio; este roteiro é o que impede as listas de
// divergirem. Falha com o nome da ferramenta e do item que falta.
import { existsSync, readFileSync } from 'node:fs';

import { isFolder, legacyEntries } from './legacyIgnore.mjs';

/** Pastas de saída e de ferramentaria local: toda ferramenta que lê arquivos as ignora. */
const COMMON = ['node_modules', 'dist', 'coverage', 'playwright-report', 'test-results', 'tools'];

/** O código herdado (`.legacyignore`). O ESLint, o Prettier e o Vitest leem a lista; o `.ecrc` e
 * o `tsconfig.app.json` não leem arquivo, então repetem cada entrada, e este roteiro confere. */
const LEGACY = legacyEntries();

const read = (file) => readFileSync(file, 'utf8');

/** `.ecrc`: expressões regulares; cada pasta comum tem de casar com `<pasta>/x`. */
const ecrc = () => {
  const patterns = JSON.parse(read('.ecrc')).Exclude.map((source) => new RegExp(source));
  return COMMON.filter((name) => !patterns.some((pattern) => pattern.test(`${name}/x`)));
};

/** `.ecrc`: uma pasta casa com `<pasta>x`, e um arquivo com o próprio caminho. */
const ecrcLegacy = () => {
  const patterns = JSON.parse(read('.ecrc')).Exclude.map((source) => new RegExp(source));
  return LEGACY.filter(
    (entry) => !patterns.some((pattern) => pattern.test(isFolder(entry) ? `${entry}x` : entry)),
  );
};

/** `tsconfig.app.json`: o `exclude` cita a entrada, sem a barra final. O `include` dele é só
 * `src` e `tests`, então só as entradas dessas duas pastas precisam constar. */
const tsconfigLegacy = () => {
  const text = read('tsconfig.app.json');
  return LEGACY.filter((entry) => entry.startsWith('src/') || entry.startsWith('tests/')).filter(
    (entry) => !text.includes(`"${entry.replace(/\/$/, '')}"`),
  );
};

/** `.markdownlint-cli2.yaml`: globs em `ignores`; basta citar a pasta. */
const markdownlint = () => {
  const text = read('.markdownlint-cli2.yaml');
  return COMMON.filter((name) => !new RegExp(`['"].*\\b${name}/\\*\\*['"]`).test(text));
};

/** `eslint.config.js`: a lista `ignores` cita o nome da pasta. */
const eslint = () => {
  const text = read('eslint.config.js');
  return COMMON.filter((name) => !text.includes(`'${name}'`));
};

/** `.prettierignore`: opcional; existe quando o Prettier está adotado. */
const prettier = () => {
  if (!existsSync('.prettierignore')) return [];
  const lines = read('.prettierignore')
    .split('\n')
    .map((line) => line.trim());
  return COMMON.filter((name) => !lines.includes(name));
};

const checks = {
  '.ecrc': ecrc,
  '.markdownlint-cli2.yaml': markdownlint,
  'eslint.config.js': eslint,
  '.prettierignore': prettier,
  '.ecrc (código herdado)': ecrcLegacy,
  'tsconfig.app.json (código herdado)': tsconfigLegacy,
};

const failures = Object.entries(checks).flatMap(([file, missing]) =>
  missing().map((name) => `${file} não ignora ${name}`),
);

if (failures.length > 0) {
  console.error(failures.map((message) => `  ✗ ${message}`).join('\n'));
  process.exit(1);
}
console.log(
  `ignores conferidos: ${COMMON.length} pastas em ${Object.keys(checks).length} ferramentas.`,
);
