import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { boardReducer } from '@/presentation/board/state/boardReducer';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';

import { boardIds } from '@tests/support/boardIds';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const sceneIn = (id: string, position: number) =>
  aScene({ id: aSceneId(id), step: 1, position: aPosition(position) });

const run = (actions: readonly BoardAction[]) => actions.reduce(boardReducer, aBoardViewState());

describe('presentation · board · state · boardReducer', () => {
  it('pedir, receber e pedir mais leva a coluna do esqueleto às cenas das duas páginas', () => {
    const state = run([
      { kind: 'firstPageRequested', step: 1 },
      {
        kind: 'firstPageLoaded',
        step: 1,
        scenes: [sceneIn('a', 1024)],
        total: aTotalCount(DEFAULT_PAGE_SIZE + 1),
      },
      { kind: 'nextPageRequested', step: 1 },
      {
        kind: 'nextPageLoaded',
        step: 1,
        scenes: [sceneIn('b', 2048)],
        total: aTotalCount(DEFAULT_PAGE_SIZE + 1),
      },
    ]);
    expect(boardIds(state.board.confirmed)[1]).toEqual(['a', 'b']);
    expect(state.loads[1]).toEqual({ kind: 'ready', pages: 2, total: 21, more: { kind: 'none' } });
  });

  it('a falha da primeira página depois a recarga leva a coluna da mensagem às cenas', () => {
    const state = run([
      { kind: 'firstPageRequested', step: 1 },
      { kind: 'firstPageFailed', step: 1, message: 'Sem conexão.' },
      { kind: 'firstPageRequested', step: 1 },
      { kind: 'firstPageLoaded', step: 1, scenes: [sceneIn('a', 1024)], total: aTotalCount(1) },
    ]);
    expect(columnLoadOf(state.loads, 1).kind).toBe('ready');
  });

  it('o estado recebido não muda', () => {
    const initial = aBoardViewState();
    boardReducer(initial, { kind: 'firstPageRequested', step: 1 });
    expect(columnLoadOf(initial.loads, 1).kind).toBe('idle');
  });
});
