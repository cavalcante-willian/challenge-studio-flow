// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { exportViolations } from '@tests/support/architecture/exportViolations';
import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

const check = (fileName: string, text: string): string[] =>
  exportViolations(fileName, parseSource(fileName, text));

describe('arquitetura · um export por arquivo', () => {
  it('aceita um export com o nome do arquivo', () => {
    expect(check('canMove.ts', 'export const canMove = () => true;')).toEqual([]);
  });

  it('aceita uma interface, um tipo e uma função com o nome do arquivo', () => {
    expect(check('Result.ts', 'export interface Result<T> { value: T }')).toEqual([]);
    expect(check('StepId.ts', 'export type StepId = 1 | 2;')).toEqual([]);
    expect(check('parse.ts', 'export function parse() {}')).toEqual([]);
  });

  it('aceita o componente em um arquivo .tsx', () => {
    expect(check('Card.tsx', 'export const Card = () => <div />;')).toEqual([]);
  });

  it('aceita o import ao lado do export', () => {
    expect(check('a.ts', "import { b } from '@/domain/b';\nexport const a = b;")).toEqual([]);
  });

  it('aceita só o símbolo de marca declarado em Brand.ts', () => {
    const text = 'declare const brand: unique symbol;\nexport type Brand<T> = T & { [brand]: 1 };';
    expect(check('Brand.ts', text)).toEqual([]);
  });

  it('acusa dois exports no mesmo arquivo', () => {
    const violations = check('x.ts', 'export const a = 1;\nexport const b = 2;');
    expect(violations).toContain('x.ts: exporta 2 peças, e deve ser exatamente 1');
  });

  it('acusa um arquivo sem export', () => {
    expect(check('x.ts', "import { a } from '@/domain/a';")).toEqual([
      'x.ts: exporta 0 peças, e deve ser exatamente 1',
    ]);
  });

  it('acusa o export com nome diferente do arquivo', () => {
    expect(check('canMove.ts', 'export const other = 1;')).toEqual([
      'canMove.ts: o export (other) deve ter o nome do arquivo',
    ]);
  });

  it('acusa export default', () => {
    expect(check('x.ts', 'export default function x() {}')).toContain(
      'x.ts: export default é proibido',
    );
    expect(check('y.ts', 'const y = 1;\nexport default y;')).toContain(
      'y.ts: export default é proibido',
    );
  });

  it('acusa declaração solta no topo', () => {
    const violations = check('x.ts', 'const helper = 1;\nexport const x = helper;');
    expect(violations).toEqual([
      'x.ts: declaração solta no topo (helper); extraia para o seu arquivo',
    ]);
  });

  it('acusa função, interface e tipo soltos', () => {
    const text = 'function f() {}\ninterface I {}\ntype T = 1;\nexport const x = 1;';
    expect(check('x.ts', text)).toHaveLength(3);
  });

  it('acusa o símbolo de marca fora de Brand.ts', () => {
    expect(
      check('Other.ts', 'declare const brand: unique symbol;\nexport type Other = 1;'),
    ).toHaveLength(1);
  });

  it('as camadas de src/ respeitam a regra', () => {
    const violations = layerSources(SRC).flatMap(({ file, source }) =>
      exportViolations(file, source),
    );
    expect(violations).toEqual([]);
  });
});
