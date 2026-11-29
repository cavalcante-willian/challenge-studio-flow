// @vitest-environment node
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { caseCollisions } from '@tests/support/architecture/caseCollisions';
import { listFiles } from '@tests/support/architecture/listFiles';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

const filesUnder = (folder: string): string[] =>
  listFiles(`${ROOT}${folder}`).map((path) => relative(ROOT, path));

describe('arquitetura · sem nomes que só diferem na caixa', () => {
  it('acusa um tipo e uma função com o mesmo nome em caixas diferentes', () => {
    const type = 'src/domain/errors/InvalidTransition.ts';
    const factory = 'src/domain/errors/invalidTransition.ts';
    expect(caseCollisions([type, factory])).toEqual([`só diferem na caixa: ${type}, ${factory}`]);
  });

  it('acusa também quando só a pasta difere na caixa', () => {
    expect(caseCollisions(['src/domain/Scene/a.ts', 'src/domain/scene/a.ts'])).toHaveLength(1);
  });

  it('acusa cada grupo uma vez só, mesmo com três nomes', () => {
    expect(caseCollisions(['a/X.ts', 'a/x.ts', 'a/X.TS', 'a/y.ts'])).toHaveLength(1);
  });

  it('aceita nomes diferentes e o mesmo nome em pastas diferentes', () => {
    expect(caseCollisions(['a/x.ts', 'a/y.ts', 'b/x.ts'])).toEqual([]);
  });

  it('aceita uma lista vazia', () => {
    expect(caseCollisions([])).toEqual([]);
  });

  it('src/ e tests/ não têm arquivos que só diferem na caixa', () => {
    expect(caseCollisions([...filesUnder('src'), ...filesUnder('tests')])).toEqual([]);
  });
});
