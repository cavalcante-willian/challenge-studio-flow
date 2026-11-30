// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { barrelViolations } from '@tests/support/architecture/barrelViolations';
import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

const check = (fileName: string, text: string): string[] =>
  barrelViolations(fileName, parseSource(fileName, text));

describe('arquitetura · sem barris', () => {
  it('acusa um arquivo index', () => {
    expect(check('domain/step/index.ts', 'export const a = 1;')).toEqual([
      'domain/step/index.ts: arquivo index (barrel) é proibido',
    ]);
    expect(check('presentation/index.tsx', 'export const a = 1;')).toHaveLength(1);
  });

  it('acusa export * from', () => {
    expect(check('x.ts', "export * from './a';")).toHaveLength(1);
  });

  it('acusa export { … } from', () => {
    expect(check('x.ts', "export { a } from './a';")).toHaveLength(1);
  });

  it('acusa export em lista', () => {
    expect(check('x.ts', 'const a = 1;\nexport { a };')).toHaveLength(1);
  });

  it('acusa o index e o re-export juntos', () => {
    expect(check('index.ts', "export * from './a';\nexport { b } from './b';")).toHaveLength(3);
  });

  it('aceita o export na declaração e o import', () => {
    expect(check('x.ts', "import { a } from './a';\nexport const x = a;")).toEqual([]);
  });

  it('aceita um nome que apenas contém index', () => {
    expect(check('reindex.ts', 'export const reindex = 1;')).toEqual([]);
  });

  it('as camadas de src/ respeitam a regra', () => {
    const violations = layerSources(SRC).flatMap(({ file, source }) =>
      barrelViolations(file, source),
    );
    expect(violations).toEqual([]);
  });
});
