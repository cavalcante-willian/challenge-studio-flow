import { describe, expect, it } from 'vitest';

import { type Handlers } from '@/domain/match/Handlers';
import { matchKind } from '@/domain/match/matchKind';

type Light =
  | { readonly kind: 'red' }
  | { readonly kind: 'green'; readonly seconds: number }
  | { readonly kind: 'off' };

const describeLight = (light: Light): string =>
  matchKind(light, {
    red: () => 'pare',
    green: ({ seconds }) => `siga por ${seconds}s`,
    off: () => 'apagado',
  });

describe('domain · match · matchKind', () => {
  it('chama a entrada do kind do valor', () => {
    expect([describeLight({ kind: 'red' }), describeLight({ kind: 'off' })]).toEqual([
      'pare',
      'apagado',
    ]);
  });

  it('entrega à entrada a própria variante, com os campos dela', () => {
    expect(describeLight({ kind: 'green', seconds: 30 })).toBe('siga por 30s');
  });

  it('só chama uma entrada: a do kind do valor', () => {
    const called: string[] = [];
    matchKind<Light, void>(
      { kind: 'off' },
      {
        red: () => void called.push('red'),
        green: () => void called.push('green'),
        off: () => void called.push('off'),
      },
    );
    expect(called).toEqual(['off']);
  });

  it('esquecer uma variante na tabela não compila', () => {
    // @ts-expect-error falta a entrada `off`, e o compilador a exige
    const incomplete: Handlers<Light, string> = { red: () => 'a', green: () => 'b' };
    expect(Object.keys(incomplete)).toEqual(['red', 'green']);
  });
});
