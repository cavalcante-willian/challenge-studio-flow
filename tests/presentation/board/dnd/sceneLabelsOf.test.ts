import { describe, expect, it } from 'vitest';

import { sceneLabelsOf } from '@/presentation/board/dnd/sceneLabelsOf';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aColumnView } from '@tests/support/factories/aColumnView';

const columns = [aColumnView({ step: 1, scenes: aColumnOf(1, [['a', 1024]]).scenes })];

describe('presentation · board · dnd · sceneLabelsOf', () => {
  it('o identificador de uma cena dá o nome dela, com o título', () => {
    expect(sceneLabelsOf(columns, 'a')).toEqual(['a cena Cena']);
  });

  it.each(['b', 'column-1', ''])('o identificador %j não é de cena, e não tem nome', (id) => {
    expect(sceneLabelsOf(columns, id)).toEqual([]);
  });
});
