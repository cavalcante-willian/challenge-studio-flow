import { describe, expect, it } from 'vitest';

import { columnOf } from '@/domain/board/columnOf';
import { sceneDialogViewOf } from '@/presentation/scene/dialog/sceneDialogViewOf';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSceneId } from '@tests/support/factories/aSceneId';

const board = aBoard([aColumnOf(2, [['a', 1024]])]);

describe('presentation · scene · dialog · sceneDialogViewOf', () => {
  it('sem seleção, o diálogo está fechado', () => {
    expect(sceneDialogViewOf({ kind: 'none' }, board)).toEqual({ kind: 'closed' });
  });

  it('uma cena escolhida que o quadro tem abre o diálogo com a cena que o quadro tem agora', () => {
    const view = sceneDialogViewOf({ kind: 'existing', sceneId: aSceneId('a') }, board);
    expect(view.kind === 'editing' && view.scene).toBe(columnOf(board, 2).scenes[0]);
  });

  it('uma cena escolhida que o quadro já não tem deixa o diálogo fechado', () => {
    expect(sceneDialogViewOf({ kind: 'existing', sceneId: aSceneId('z') }, board)).toEqual({
      kind: 'closed',
    });
  });

  it('pedir uma cena nova abre o diálogo de criação', () => {
    expect(sceneDialogViewOf({ kind: 'creating' }, board)).toEqual({ kind: 'creating' });
  });
});
