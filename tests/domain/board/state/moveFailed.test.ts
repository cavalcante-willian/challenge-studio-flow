import { describe, expect, it } from 'vitest';

import { findScene } from '@/domain/board/findScene';
import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { moveFailed } from '@/domain/board/state/moveFailed';
import { newOperationId } from '@/domain/board/state/newOperationId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aSceneId } from '@tests/support/factories/aSceneId';

const m1 = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });
const m2 = aPendingMove({ id: 'm2', sceneId: 'b', step: 2, position: 2048 });
const m3 = aPendingMove({ id: 'm3', sceneId: 'a', step: 3, position: 1024 });
const state = {
  confirmed: aBoard([
    aColumnOf(1, [
      ['a', 1024],
      ['b', 2048],
    ]),
  ]),
  pending: [m1, m2, m3],
};

const stepOf = (shown: ReturnType<typeof displayedBoard>, id: string): number | undefined =>
  findScene(shown, aSceneId(id))?.step;

describe('domain · board · state · moveFailed', () => {
  it('com `m1`, `m2` e `m3` pendentes, a cena `a` está na etapa 3 e a `b` na 2', () => {
    const shown = displayedBoard(state);
    expect([stepOf(shown, 'a'), stepOf(shown, 'b')]).toEqual([3, 2]);
  });

  it('a falha de `m1` tira `m1` e `m3`, da mesma cena, e deixa `m2`, de outra', () => {
    expect(moveFailed(state, m1.id).pending).toEqual([m2]);
  });

  it('depois da falha de `m1`, a cena `a` volta à etapa 1 e a `b` continua na 2', () => {
    const shown = displayedBoard(moveFailed(state, m1.id));
    expect([stepOf(shown, 'a'), stepOf(shown, 'b')]).toEqual([1, 2]);
  });

  it('a falha de um movimento tira só os que a mesma cena fez depois, e não os de antes', () => {
    expect(moveFailed(state, m3.id).pending).toEqual([m1, m2]);
  });

  it('a falha do único pendente da cena tira só ele', () => {
    expect(moveFailed(state, m2.id).pending).toEqual([m1, m3]);
  });

  it('não muda o confirmado', () => {
    expect(moveFailed(state, m1.id).confirmed).toBe(state.confirmed);
  });

  it('com o identificador de uma operação que não é pendente, não muda nada', () => {
    expect(moveFailed(state, newOperationId(idSourceFake('x')))).toBe(state);
  });

  it('não altera o estado recebido', () => {
    moveFailed(state, m1.id);
    expect(state.pending).toEqual([m1, m2, m3]);
  });
});
