import { describe, expect, it } from 'vitest';

import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { moveRefused } from '@/presentation/board/state/moveRefused';
import { moveRequested } from '@/presentation/board/state/moveRequested';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';

const first = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });
const second = aPendingMove({ id: 'm2', sceneId: 'b', step: 2, position: 2048 });
const third = aPendingMove({ id: 'm3', sceneId: 'a', step: 3, position: 1024 });

const requested = [first, second, third].reduce(
  moveRequested,
  aBoardViewState({
    board: {
      confirmed: aBoard([
        aColumnOf(1, [
          ['a', 1024],
          ['b', 2048],
        ]),
      ]),
      pending: [],
    },
  }),
);

describe('presentation · board · state · moveRefused', () => {
  it('a mensagem do erro vira o aviso da tela', () => {
    expect(moveRefused(requested, first.id, 'Sem conexão.').notice).toEqual(['Sem conexão.']);
  });

  it('o movimento sai dos pendentes, junto dos seguintes da mesma cena, e só deles', () => {
    const state = moveRefused(requested, first.id, 'x');
    expect(state.board.pending).toEqual([second]);
  });

  it('a cena volta ao lugar confirmado, e a outra continua onde a pessoa a pôs', () => {
    const state = moveRefused(requested, first.id, 'x');
    expect(boardIds(displayedBoard(state.board))).toEqual({
      1: ['a'],
      2: ['b'],
      3: [],
      4: [],
      5: [],
    });
  });

  it('um movimento que não é pendente não muda os pendentes, mas o aviso aparece', () => {
    const state = moveRefused(
      requested,
      aPendingMove({ id: 'zz', sceneId: 'a', step: 2, position: 1 }).id,
      'x',
    );
    expect(state.board.pending).toEqual(requested.board.pending);
    expect(state.notice).toEqual(['x']);
  });
});
