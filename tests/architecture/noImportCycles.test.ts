// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { importCycles } from '@tests/support/architecture/importCycles';
import { importGraph } from '@tests/support/architecture/importGraph';
import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

const graphOf = (edges: Record<string, string[]>): ReturnType<typeof importGraph> =>
  new Map(Object.entries(edges));

describe('arquitetura · sem ciclos de importação', () => {
  it('acusa um ciclo de três arquivos, com o caminho', () => {
    const graph = graphOf({
      'domain/a': ['domain/b'],
      'domain/b': ['domain/c'],
      'domain/c': ['domain/a'],
    });
    expect(importCycles(graph)).toEqual([
      'ciclo de importação: domain/a -> domain/b -> domain/c -> domain/a',
    ]);
  });

  it('acusa um arquivo que importa a si mesmo', () => {
    expect(importCycles(graphOf({ 'domain/a': ['domain/a'] }))).toEqual([
      'ciclo de importação: domain/a -> domain/a',
    ]);
  });

  it('acusa o ciclo uma vez só, e não uma por arquivo que participa dele', () => {
    const graph = graphOf({
      'domain/a': ['domain/b'],
      'domain/b': ['domain/a'],
      'domain/c': ['domain/a'],
    });
    expect(importCycles(graph)).toEqual(['ciclo de importação: domain/a -> domain/b -> domain/a']);
  });

  it('acusa dois ciclos separados', () => {
    const graph = graphOf({
      'domain/a': ['domain/b'],
      'domain/b': ['domain/a'],
      'domain/c': ['domain/d'],
      'domain/d': ['domain/c'],
    });
    expect(importCycles(graph)).toHaveLength(2);
  });

  it('deixa passar dois caminhos que se encontram sem fechar ciclo', () => {
    const graph = graphOf({
      'domain/a': ['domain/b', 'domain/c'],
      'domain/b': ['domain/d'],
      'domain/c': ['domain/d'],
      'domain/d': [],
    });
    expect(importCycles(graph)).toEqual([]);
  });

  it('ignora o que um arquivo importa e não está no grafo', () => {
    expect(importCycles(graphOf({ 'domain/a': ['domain/fora'] }))).toEqual([]);
  });

  it('lê os imports absolutos e os da mesma pasta, e ignora os pacotes', () => {
    const sources = [
      {
        layer: 'domain',
        file: 'domain/a.ts',
        source: parseSource(
          'a.ts',
          "import { b } from '@/domain/b';\nimport { c } from './c';\nimport x from 'react';",
        ),
      },
    ] as const;
    expect(importGraph(sources).get('domain/a')).toEqual(['domain/b', 'domain/c']);
  });

  it('as camadas de src/ não têm ciclo', () => {
    expect(importCycles(importGraph(layerSources(SRC)))).toEqual([]);
  });
});
