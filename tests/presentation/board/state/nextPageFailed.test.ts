import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { firstPageLoaded } from '@/presentation/board/state/firstPageLoaded';
import { nextPageFailed } from '@/presentation/board/state/nextPageFailed';

import { boardIds } from '@tests/support/boardIds';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const ready = () =>
  firstPageLoaded(
    aBoardViewState(),
    2,
    [aScene({ id: aSceneId('a'), step: 2 })],
    aTotalCount(DEFAULT_PAGE_SIZE + 1),
  );

describe('presentation · board · state · nextPageFailed', () => {
  it('o "carregar mais" mostra a mensagem e a página a pedir de novo', () => {
    const state = nextPageFailed(ready(), 2, 'Sem conexão.');
    expect(state.loads[2]).toMatchObject({
      kind: 'ready',
      more: { kind: 'failed', page: 2, message: 'Sem conexão.' },
    });
  });

  it('as cenas que a coluna já tinha ficam como estavam', () => {
    const state = nextPageFailed(ready(), 2, 'Sem conexão.');
    expect(boardIds(state.board.confirmed)[2]).toEqual(['a']);
  });

  it('numa coluna que ainda não tem a primeira página, não muda nada', () => {
    expect(nextPageFailed(aBoardViewState(), 2, 'x').loads[2]).toEqual({ kind: 'idle' });
  });
});
