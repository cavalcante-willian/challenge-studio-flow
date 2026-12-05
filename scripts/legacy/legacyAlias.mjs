// Plugin do Vite que liga os testes de `tests/legacy/` à cópia extraída do código original.
//
// - `@legacy/x` nos testes aponta para `src/x` da cópia.
// - `@/x` dentro da cópia aponta para a própria cópia, e não para o `src/` do projeto, porque o
//   código original e o novo têm peças com o mesmo caminho.
import { join } from 'node:path';

import { LEGACY_ROOT } from './legacySource.mjs';

const LEGACY_PREFIX = '@legacy/';

/** @param {string} projectSrc o `src/` do projeto, com a barra final */
export const legacyAlias = (projectSrc) => ({
  name: 'studioflow-legacy-alias',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    const insideCopy = importer?.startsWith(LEGACY_ROOT) === true;
    const target = source.startsWith(LEGACY_PREFIX)
      ? source.slice(LEGACY_PREFIX.length)
      : insideCopy && source.startsWith(projectSrc)
        ? source.slice(projectSrc.length)
        : undefined;
    return target === undefined
      ? null
      : this.resolve(join(LEGACY_ROOT, 'src', target), importer, { ...options, skipSelf: true });
  },
});
