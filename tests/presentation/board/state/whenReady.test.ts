import { describe, expect, it } from 'vitest';

import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';
import { readyLoad } from '@/presentation/board/state/readyLoad';
import { whenReady } from '@/presentation/board/state/whenReady';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

const loading: ColumnLoad = { kind: 'loading' };

describe('presentation · board · state · whenReady', () => {
  it('transforma a coluna que já tem a primeira página', () => {
    const result = whenReady(readyLoad(1, aTotalCount(1)), () => loading);
    expect(result).toBe(loading);
  });

  it.each<ColumnLoad>([{ kind: 'idle' }, { kind: 'loading' }, { kind: 'failure', message: 'x' }])(
    'deixa o carregamento %j como estava, sem chamar a transformação',
    (load) => {
      let called = false;
      const result = whenReady(load, () => {
        called = true;
        return loading;
      });
      expect([result, called]).toEqual([load, false]);
    },
  );
});
