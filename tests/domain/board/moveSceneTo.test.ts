import { describe, expect, it } from 'vitest';

import { findScene } from '@/domain/board/findScene';
import { moveSceneTo } from '@/domain/board/moveSceneTo';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aSceneId } from '@tests/support/factories/aSceneId';

const board = aBoard([
  aColumnOf(1, [
    ['a', 1024],
    ['b', 2048],
    ['c', 3072],
  ]),
  aColumnOf(2, [['d', 1024]]),
]);

describe('domain · board · moveSceneTo', () => {
  it('leva a cena para a coluna da etapa nova, no lugar que a posição manda', () => {
    const moved = moveSceneTo(board, aSceneId('b'), { step: 2, position: aPosition(512) });
    expect(boardIds(moved)).toEqual({ 1: ['a', 'c'], 2: ['b', 'd'], 3: [], 4: [], 5: [] });
  });

  it('reordena dentro da mesma coluna', () => {
    const moved = moveSceneTo(board, aSceneId('c'), { step: 1, position: aPosition(512) });
    expect(boardIds(moved)[1]).toEqual(['c', 'a', 'b']);
  });

  it('a cena movida leva a etapa e a posição novas, e o resto como estava', () => {
    const moved = moveSceneTo(board, aSceneId('a'), { step: 2, position: aPosition(4096) });
    expect(findScene(moved, aSceneId('a'))).toMatchObject({
      id: 'a',
      step: 2,
      position: 4096,
      title: 'Cena',
    });
  });

  it('não carimba nada: é só o que a tela mostra enquanto a gravação não volta', () => {
    const moved = moveSceneTo(board, aSceneId('a'), { step: 2, position: aPosition(4096) });
    expect(findScene(moved, aSceneId('a'))?.updatedAt.asText()).toBe('');
  });

  it('com uma cena que o quadro não tem carregada, devolve o mesmo quadro', () => {
    const moved = moveSceneTo(board, aSceneId('x'), { step: 3, position: aPosition(1024) });
    expect(moved).toBe(board);
  });

  it('não altera o quadro recebido', () => {
    moveSceneTo(board, aSceneId('a'), { step: 2, position: aPosition(4096) });
    expect(boardIds(board)[1]).toEqual(['a', 'b', 'c']);
  });
});
