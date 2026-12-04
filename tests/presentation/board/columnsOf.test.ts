import { describe, expect, it } from 'vitest';

import { columnLoaded } from '@/domain/board/state/columnLoaded';
import { emptyBoardState } from '@/domain/board/state/emptyBoardState';
import { columnsOf } from '@/presentation/board/columnsOf';
import { initialBoardViewState } from '@/presentation/board/state/initialBoardViewState';

import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';

describe('presentation · board · columnsOf', () => {
  it('é uma coluna por etapa, na ordem do fluxo', () => {
    expect(columnsOf(initialBoardViewState).map(({ step }) => step)).toEqual([1, 2, 3, 4, 5]);
  });

  it('cada coluna traz o carregamento da sua etapa', () => {
    const state = aBoardViewState({
      loads: { ...initialBoardViewState.loads, 3: { kind: 'loading' } },
    });
    expect(columnsOf(state).map(({ load }) => load.kind)).toEqual([
      'idle',
      'idle',
      'loading',
      'idle',
      'idle',
    ]);
  });

  it('as cenas são as do confirmado, na ordem da coluna', () => {
    const board = columnLoaded(
      emptyBoardState,
      aColumnOf(2, [
        ['a', 1024],
        ['b', 2048],
      ]),
    );
    const columns = columnsOf(aBoardViewState({ board }));
    expect(columns[1]?.scenes.map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('as cenas com movimento pendente vêm em cada coluna, e sem movimento a lista é vazia', () => {
    const board = {
      ...columnLoaded(emptyBoardState, aColumnOf(1, [['a', 1024]])),
      pending: [aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 })],
    };
    expect([
      columnsOf(aBoardViewState({ board })).map(({ pendingSceneIds }) => pendingSceneIds),
      columnsOf(initialBoardViewState).map(({ pendingSceneIds }) => pendingSceneIds),
    ]).toEqual([
      [['a'], ['a'], ['a'], ['a'], ['a']],
      [[], [], [], [], []],
    ]);
  });

  it('um movimento pendente aparece na coluna de destino, por cima do confirmado', () => {
    const board = {
      ...columnLoaded(emptyBoardState, aColumnOf(1, [['a', 1024]])),
      pending: [aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 })],
    };
    const columns = columnsOf(aBoardViewState({ board }));
    expect(columns.map(({ scenes }) => scenes.length)).toEqual([0, 1, 0, 0, 0]);
  });
});
