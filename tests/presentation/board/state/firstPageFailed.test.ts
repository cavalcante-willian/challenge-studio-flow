import { describe, expect, it } from 'vitest';

import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { firstPageFailed } from '@/presentation/board/state/firstPageFailed';
import { firstPageLoaded } from '@/presentation/board/state/firstPageLoaded';

import { boardIds } from '@tests/support/boardIds';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · state · firstPageFailed', () => {
  it('a coluna mostra a mensagem do erro', () => {
    const state = firstPageFailed(aBoardViewState(), 2, 'Sem conexão.');
    expect(state.loads[2]).toEqual({ kind: 'failure', message: 'Sem conexão.' });
  });

  it('o quadro não muda, e nada é mostrado como carregado', () => {
    const loaded = firstPageLoaded(
      aBoardViewState(),
      2,
      [aScene({ id: aSceneId('a'), step: 2 })],
      aTotalCount(1),
    );
    const state = firstPageFailed(loaded, 2, 'Sem conexão.');
    expect(state.board).toBe(loaded.board);
    expect(boardIds(state.board.confirmed)[2]).toEqual(['a']);
  });

  it('as outras colunas não mudam', () => {
    expect(columnLoadOf(firstPageFailed(aBoardViewState(), 2, 'x').loads, 3).kind).toBe('idle');
  });
});
