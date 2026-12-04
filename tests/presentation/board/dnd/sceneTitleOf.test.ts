import { describe, expect, it } from 'vitest';

import { sceneTitleOf } from '@/presentation/board/dnd/sceneTitleOf';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aColumnView } from '@tests/support/factories/aColumnView';

const columns = [
  aColumnView({ step: 1, scenes: aColumnOf(1, [['a', 1024]]).scenes }),
  aColumnView({ step: 2, scenes: aColumnOf(2, [['b', 1024]]).scenes }),
];

describe('presentation · board · dnd · sceneTitleOf', () => {
  it('dá o título da cena do identificador, em qualquer coluna', () => {
    expect([sceneTitleOf(columns, 'a'), sceneTitleOf(columns, 'b')]).toEqual(['Cena', 'Cena']);
  });

  it('uma cena que não está no quadro tem o título vazio', () => {
    expect(sceneTitleOf(columns, 'z')).toBe('');
  });
});
