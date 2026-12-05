import { describe, expect, it } from 'vitest';

import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { firstPageRequested } from '@/presentation/board/state/firstPageRequested';
import { readyLoad } from '@/presentation/board/state/readyLoad';

import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · state · firstPageRequested', () => {
  it('a coluna passa a esperar a primeira página', () => {
    expect(firstPageRequested(aBoardViewState(), 2).loads[2]).toEqual({ kind: 'loading' });
  });

  it('uma recarga troca a coluna pronta pela espera, e as outras colunas não mudam', () => {
    const ready = aBoardViewState();
    const state = firstPageRequested(
      {
        ...ready,
        loads: { ...ready.loads, 2: readyLoad(1, aTotalCount(1)), 3: readyLoad(1, aTotalCount(1)) },
      },
      2,
    );
    expect([columnLoadOf(state.loads, 2).kind, columnLoadOf(state.loads, 3).kind]).toEqual([
      'loading',
      'ready',
    ]);
  });
});
