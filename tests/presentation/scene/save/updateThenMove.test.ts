import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { failure } from '@/domain/result/failure';
import { makeBrand } from '@/domain/value/makeBrand';
import { updateThenMove } from '@/presentation/scene/save/updateThenMove';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSaveDeps } from '@tests/support/factories/aSaveDeps';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = aScene({ id: aSceneId('a'), step: 1 });
const board = aBoard([aColumnOf(1, [['a', 1024]]), aColumnOf(2, [['b', 1024]])]);
const retitled = { title: makeBrand<string, 'SceneTitle'>('Partida') };

describe('presentation · scene · save · updateThenMove', () => {
  it('sem mudança e na mesma etapa, não pede nada ao servidor', async () => {
    const { deps, updateScene, moveScene } = aSaveDeps();
    expect(await updateThenMove(deps, board, scene, '1', {})).toEqual({ kind: 'saved' });
    expect([updateScene.commands, moveScene.commands]).toEqual([[], []]);
  });

  it('com mudança, grava a edição e conta ao quadro a cena que o servidor devolveu', async () => {
    const { deps, updateScene, saved } = aSaveDeps();
    await updateThenMove(deps, board, scene, '1', retitled);
    expect(updateScene.commands).toEqual([{ scene, changes: retitled }]);
    expect(saved.map(({ title }) => title)).toEqual(['Partida']);
  });

  it('com mudança e etapa nova, grava a edição e depois move a cena editada', async () => {
    const { deps, moveScene, saved } = aSaveDeps();
    expect(await updateThenMove(deps, board, scene, '2', retitled)).toEqual({ kind: 'saved' });
    expect(moveScene.commands.map(({ scene: moved }) => moved.title)).toEqual(['Partida']);
    expect(saved).toHaveLength(2);
  });

  it('se editar falha, a cena não é movida, e a mensagem é a da edição', async () => {
    const error = networkFailureError();
    const { deps, moveScene, saved } = aSaveDeps({ update: () => Promise.resolve(failure(error)) });
    expect(await updateThenMove(deps, board, scene, '2', retitled)).toEqual({
      kind: 'failed',
      message: error.message,
    });
    expect([moveScene.commands, saved]).toEqual([[], []]);
  });

  it('editar certo e mover falhar conta a edição e mostra só a mensagem do movimento', async () => {
    const error = invalidTransitionError(1, 3);
    const { deps, saved } = aSaveDeps({ move: () => Promise.resolve(failure(error)) });
    expect(await updateThenMove(deps, board, scene, '2', retitled)).toEqual({
      kind: 'failed',
      message: error.message,
    });
    expect(saved.map(({ title }) => title)).toEqual(['Partida']);
  });
});
