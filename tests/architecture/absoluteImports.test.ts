// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { importsOf } from '@tests/support/architecture/importsOf';
import { layerSources } from '@tests/support/architecture/layerSources';
import { relativeParentViolations } from '@tests/support/architecture/relativeParentViolations';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

describe('arquitetura · imports absolutos', () => {
  it('acusa o import que sobe de pasta', () => {
    expect(relativeParentViolations('domain/a.ts', ['../b', '../../c'])).toEqual([
      'domain/a.ts: import relativo para fora da pasta (../b); use @/',
      'domain/a.ts: import relativo para fora da pasta (../../c); use @/',
    ]);
  });

  it('aceita o caminho do alias, o da mesma pasta e o pacote', () => {
    expect(relativeParentViolations('a.ts', ['@/domain/b', './b', './sub/c', 'react'])).toEqual([]);
  });

  it('as camadas de src/ respeitam a regra', () => {
    const violations = layerSources(SRC).flatMap(({ file, source }) =>
      relativeParentViolations(file, importsOf(source)),
    );
    expect(violations).toEqual([]);
  });
});
