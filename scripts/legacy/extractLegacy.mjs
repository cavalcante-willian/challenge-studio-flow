// Preparação global do Vitest: extrai o código original do histórico do git antes dos testes e o
// apaga depois, para que ele não fique no disco nem no repositório.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { LEGACY_PATHS, LEGACY_REF, LEGACY_ROOT } from './legacySource.mjs';

const MAX_ARCHIVE_BYTES = 64 * 1024 * 1024;

const remove = () => rmSync(LEGACY_ROOT, { recursive: true, force: true });

/** O único reparo na cópia: o `Button` original tem um `;` solto dentro do JSX e não compila, o que
 * derruba toda página que o importa. Sem o `;`, o comportamento é o do original. */
const BUTTON = 'src/components/button/index.tsx';
const STRAY = '{...props} />;\n    );';
const repairButton = () => {
  const file = join(LEGACY_ROOT, BUTTON);
  writeFileSync(file, readFileSync(file, 'utf8').replace(STRAY, '{...props} />\n    );'));
};

export const setup = () => {
  remove();
  mkdirSync(LEGACY_ROOT, { recursive: true });
  try {
    const archive = execFileSync('git', ['archive', LEGACY_REF, '--', ...LEGACY_PATHS], {
      maxBuffer: MAX_ARCHIVE_BYTES,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    execFileSync('tar', ['-x', '-C', LEGACY_ROOT], { input: archive });
    repairButton();
  } catch (cause) {
    remove();
    throw new Error(
      `Não foi possível extrair o código original do commit ${LEGACY_REF}. ` +
        'Num clone raso, busque o histórico inteiro (`git fetch --unshallow`).',
      { cause },
    );
  }
};

export const teardown = remove;
