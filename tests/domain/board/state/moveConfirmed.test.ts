import { describe, expect, it } from 'vitest';

import { findScene } from '@/domain/board/findScene';
import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { moveConfirmed } from '@/domain/board/state/moveConfirmed';
import { newOperationId } from '@/domain/board/state/newOperationId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const state = {
  confirmed: aBoard([aColumnOf(1, [['a', 1024]])]),
  pending: [
    aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 }),
    aPendingMove({ id: 'm2', sceneId: 'a', step: 3, position: 1024 }),
  ],
};
const confirmedScene = aScene({ id: aSceneId('a'), step: 2, position: aPosition(1536) });
const m1 = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 }).id;

describe('domain · board · state · moveConfirmed', () => {
  it('o movimento deixa de ser pendente, e os outros seguem', () => {
    expect(moveConfirmed(state, m1, confirmedScene).pending.map(({ id }) => id)).toEqual(['m2']);
  });

  it('a cena entra no confirmado como o servidor a devolveu, e não como foi enviada', () => {
    const next = moveConfirmed(state, m1, confirmedScene);
    expect(boardIds(next.confirmed)).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
    expect(findScene(next.confirmed, aSceneId('a'))?.position).toBe(1536);
  });

  it('o que a tela mostra continua com os pendentes que sobraram por cima', () => {
    const shown = displayedBoard(moveConfirmed(state, m1, confirmedScene));
    expect(boardIds(shown)).toEqual({ 1: [], 2: [], 3: ['a'], 4: [], 5: [] });
  });

  it('com o identificador de uma operação que não é pendente, só atualiza o confirmado', () => {
    const next = moveConfirmed(state, newOperationId(idSourceFake('x')), confirmedScene);
    expect(next.pending).toEqual(state.pending);
  });

  it('não altera o estado recebido', () => {
    moveConfirmed(state, m1, confirmedScene);
    expect(boardIds(state.confirmed)[1]).toEqual(['a']);
    expect(state.pending).toHaveLength(2);
  });
});
