// De onde vem o código do projeto original que os testes em `tests/legacy/` ainda exercitam.
// Ele não está mais na árvore: cada execução da suíte o extrai do histórico do git para uma pasta
// de cache e a apaga ao terminar.
import { fileURLToPath } from 'node:url';

/** O commit do histórico em que o código original ainda existe. */
export const LEGACY_REF = 'c32a3b0f2333755cb3a14e4518181b1f36644588';

/** Os caminhos desse commit que formam o código original e o apoio de teste dele. */
export const LEGACY_PATHS = [
  'src/App.tsx',
  'src/components',
  'src/contexts',
  'src/hooks',
  'src/pages',
  'src/reducers',
  'src/routes',
  'src/utils',
  'src/test',
];

/** A pasta de cache onde a cópia fica durante a execução. Está sob `node_modules`, para que os
 * pacotes que o código original importa sejam encontrados, e fora do versionamento. */
export const LEGACY_ROOT = fileURLToPath(
  new URL('../../node_modules/.cache/studioflow-legacy/', import.meta.url),
);
