// @vitest-environment node
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';
import { testPathsOf, untestedPieces } from '@tests/support/architecture/untestedPieces';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));
const TESTS = fileURLToPath(new URL('..', import.meta.url));

const pieceOf = (file: string, text: string) =>
  ({ layer: 'domain', file, source: parseSource(file, text) }) as const;

describe('arquitetura · cada peça tem o seu teste', () => {
  it('espelha o caminho: src/domain/a/b.ts é testado em tests/domain/a/b.test.ts', () => {
    expect(testPathsOf('domain/a/b.ts')).toEqual(['domain/a/b.test.ts', 'domain/a/b.test.tsx']);
    expect(testPathsOf('presentation/A.tsx')).toContain('presentation/A.test.tsx');
  });

  it('acusa uma função sem teste', () => {
    const sources = [pieceOf('domain/a.ts', 'export const a = () => 1;')];
    expect(untestedPieces(sources, () => false)).toEqual(['domain/a.ts']);
  });

  it('aceita a função com teste, em .ts ou em .tsx', () => {
    const sources = [pieceOf('domain/a.ts', 'export const a = () => 1;')];
    expect(untestedPieces(sources, (path) => path === 'domain/a.test.ts')).toEqual([]);
    expect(untestedPieces(sources, (path) => path === 'domain/a.test.tsx')).toEqual([]);
  });

  it('não cobra teste de um arquivo só de tipos', () => {
    const sources = [
      pieceOf('domain/A.ts', 'export interface A { readonly a: number; }'),
      pieceOf('domain/B.ts', "export type B = 'x' | 'y';"),
    ];
    expect(untestedPieces(sources, () => false)).toEqual([]);
  });

  it('cobra teste de função e de classe declaradas', () => {
    const sources = [
      pieceOf('domain/f.ts', 'export function f() { return 1; }'),
      pieceOf('domain/C.ts', 'export class C {}'),
    ];
    expect(untestedPieces(sources, () => false)).toEqual(['domain/f.ts', 'domain/C.ts']);
  });

  it('toda peça de src/ com valor em execução tem teste em tests/', () => {
    const missing = untestedPieces(layerSources(SRC), (path) => existsSync(join(TESTS, path)));
    expect(missing).toEqual([]);
  });
});
