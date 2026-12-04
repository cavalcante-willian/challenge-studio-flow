import { describe, expect, it } from 'vitest';

import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { moveRequested } from '@/presentation/board/state/moveRequested';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';

const withScene = () =>
  aBoardViewState({
    board: { confirmed: aBoard([aColumnOf(1, [['a', 1024]])]), pending: [] },
    notice: ['Falhou antes.'],
  });

const move = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });

describe('presentation · board · state · moveRequested', () => {
  it('o movimento entra nos pendentes, e a tela já mostra a cena no lugar novo', () => {
    const state = moveRequested(withScene(), move);
    expect(state.board.pending).toEqual([move]);
    expect(boardIds(displayedBoard(state.board))).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
  });

  it('o confirmado não muda: o servidor ainda não disse nada', () => {
    const state = moveRequested(withScene(), move);
    expect(boardIds(state.board.confirmed)[1]).toEqual(['a']);
  });

  it('o aviso da falha anterior sai, porque a pessoa já seguiu adiante', () => {
    expect(moveRequested(withScene(), move).notice).toEqual([]);
  });

  it('o carregamento das colunas não muda', () => {
    expect(moveRequested(withScene(), move).loads).toEqual(withScene().loads);
  });
});
