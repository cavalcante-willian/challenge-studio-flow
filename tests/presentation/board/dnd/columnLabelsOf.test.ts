import { describe, expect, it } from 'vitest';

import { columnLabelsOf } from '@/presentation/board/dnd/columnLabelsOf';

import { aColumnView } from '@tests/support/factories/aColumnView';

const columns = [
  aColumnView({ step: 1, label: 'Roteirizado' }),
  aColumnView({ step: 3, label: 'Em gravação' }),
];

describe('presentation · board · dnd · columnLabelsOf', () => {
  it('o identificador de uma coluna dá o nome dela, com a etapa por extenso', () => {
    expect(columnLabelsOf(columns, 'column-3')).toEqual(['a coluna Em gravação']);
  });

  it('o nome é o que a produção deu à etapa', () => {
    expect(columnLabelsOf([aColumnView({ step: 2, label: 'No ar' })], 'column-2')).toEqual([
      'a coluna No ar',
    ]);
  });

  it.each(['column-9', 'column-2', 'a', ''])(
    'o identificador %j não é de coluna do quadro, e não tem nome',
    (id) => {
      expect(columnLabelsOf(columns, id)).toEqual([]);
    },
  );
});
