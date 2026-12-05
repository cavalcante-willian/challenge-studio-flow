import { describe, expect, it } from 'vitest';

import { columnOf } from '@/domain/board/columnOf';
import { matchKind } from '@/domain/match/matchKind';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { boardTransitions } from '@/presentation/board/state/boardTransitions';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';

import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aScene } from '@tests/support/factories/aScene';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const move = aPendingMove({ id: 'm1', sceneId: '1', step: 2, position: 1024 });

const loadActions: readonly BoardAction[] = [
  { kind: 'firstPageRequested', step: 2 },
  { kind: 'firstPageLoaded', step: 2, scenes: [], total: aTotalCount(0) },
  { kind: 'firstPageFailed', step: 2, message: 'x' },
  { kind: 'nextPageRequested', step: 2 },
  { kind: 'nextPageLoaded', step: 2, scenes: [], total: aTotalCount(0) },
  { kind: 'nextPageFailed', step: 2, message: 'x' },
];

const moveActions: readonly BoardAction[] = [
  { kind: 'moveRequested', move },
  { kind: 'moveSucceeded', id: move.id, scene: aScene({ step: 2 }) },
  { kind: 'moveRefused', id: move.id, message: 'x' },
];

describe('presentation · board · state · boardTransitions', () => {
  it('tem uma entrada por ação de carregamento, e cada uma devolve um estado', () => {
    const state = aBoardViewState();
    expect(
      loadActions.map(
        (action) => columnLoadOf(matchKind(action, boardTransitions(state)).loads, 2).kind,
      ),
    ).toEqual(['loading', 'ready', 'failure', 'idle', 'idle', 'idle']);
  });

  it('tem uma entrada por ação de movimento, e nenhuma mexe no carregamento', () => {
    const state = aBoardViewState();
    expect(
      moveActions.map(
        (action) => columnLoadOf(matchKind(action, boardTransitions(state)).loads, 2).kind,
      ),
    ).toEqual(['idle', 'idle', 'idle']);
  });

  it('a cena confirmada de uma criação ou edição entra no quadro, sem pendente nem aviso', () => {
    const next = matchKind(
      { kind: 'sceneSaved', scene: aScene({ step: 2 }) },
      boardTransitions(aBoardViewState()),
    );
    expect([
      columnOf(next.board.confirmed, 2).scenes.length,
      next.board.pending,
      next.notice,
    ]).toEqual([1, [], []]);
  });

  it('as ações de movimento chegam aos pendentes e ao aviso', () => {
    const state = aBoardViewState();
    expect(
      moveActions.map((action) => {
        const next = matchKind(action, boardTransitions(state));
        return [next.board.pending.length, next.notice.length];
      }),
    ).toEqual([
      [1, 0],
      [0, 0],
      [0, 1],
    ]);
  });
});
