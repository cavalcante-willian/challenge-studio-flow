import { describe, expect, it } from 'vitest';

import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';
import { readyLoad } from '@/presentation/board/state/readyLoad';
import { totalsOf } from '@/presentation/board/totalsOf';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · totalsOf', () => {
  it('a coluna pronta mostra o total que o servidor contou', () => {
    expect(totalsOf(readyLoad(1, aTotalCount(7)))).toEqual([7]);
  });

  it('uma coluna pronta e vazia mostra o zero, que é um fato', () => {
    expect(totalsOf(readyLoad(1, aTotalCount(0)))).toEqual([0]);
  });

  it.each<ColumnLoad>([{ kind: 'idle' }, { kind: 'loading' }, { kind: 'failure', message: 'x' }])(
    'a coluna %j ainda não sabe o total, e nenhum é inventado',
    (load) => {
      expect(totalsOf(load)).toEqual([]);
    },
  );
});
