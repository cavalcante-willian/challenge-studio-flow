import { describe, expect, it } from 'vitest';

import { columnLabelsOf } from '@/presentation/board/dnd/columnLabelsOf';

describe('presentation · board · dnd · columnLabelsOf', () => {
  it('o identificador de uma coluna dá o nome dela, com a etapa por extenso', () => {
    expect(columnLabelsOf('column-3')).toEqual(['a coluna Em gravação']);
  });

  it.each(['column-9', 'a', ''])('o identificador %j não é de coluna, e não tem nome', (id) => {
    expect(columnLabelsOf(id)).toEqual([]);
  });
});
