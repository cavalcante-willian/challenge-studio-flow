import { describe, expect, it } from 'vitest';

import { targetLabelOf } from '@/presentation/board/dnd/targetLabelOf';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aColumnView } from '@tests/support/factories/aColumnView';

const columns = [
  aColumnView({ step: 1, scenes: aColumnOf(1, [['a', 1024]]).scenes }),
  aColumnView({ step: 2, label: 'Em pré-produção' }),
];

describe('presentation · board · dnd · targetLabelOf', () => {
  it('nomeia uma coluna e uma cena como alvos', () => {
    expect([targetLabelOf(columns, 'column-2'), targetLabelOf(columns, 'a')]).toEqual([
      'a coluna Em pré-produção',
      'a cena Cena',
    ]);
  });

  it('um identificador que não é de nada do quadro tem o nome vazio', () => {
    expect(targetLabelOf(columns, 'z')).toBe('');
  });
});
