import { describe, expect, it } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { saveSceneEdit } from '@/presentation/scene/save/saveSceneEdit';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSaveDeps } from '@tests/support/factories/aSaveDeps';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneFormValues } from '@tests/support/factories/aSceneFormValues';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = aScene({
  id: aSceneId('a'),
  title: makeBrand<string, 'SceneTitle'>('Chegada'),
  step: 1,
});
const board = aBoard([aColumnOf(1, [['a', 1024]]), aColumnOf(2, [['b', 1024]])]);

describe('presentation · scene · save · saveSceneEdit', () => {
  it('lê só o que a pessoa mudou e grava só isso', async () => {
    const { deps, updateScene } = aSaveDeps();
    await saveSceneEdit(deps, board, scene, aSceneFormValues({ title: 'Partida' }));
    expect(updateScene.commands.map(({ changes }) => changes)).toEqual([{ title: 'Partida' }]);
  });

  it('o domínio recusa os campos que não servem, todos de uma vez, sem pedir nada', async () => {
    const { deps, updateScene, moveScene } = aSaveDeps();
    const outcome = await saveSceneEdit(
      deps,
      board,
      scene,
      aSceneFormValues({ title: '', episode: 'x', step: '2' }),
    );
    expect(outcome.kind === 'invalid' && Object.keys(outcome.fieldErrors).sort()).toEqual([
      'episode',
      'title',
    ]);
    expect([updateScene.commands, moveScene.commands]).toEqual([[], []]);
  });

  it('com a etapa escolhida diferente, move a cena depois de gravar a edição', async () => {
    const { deps, moveScene } = aSaveDeps();
    const outcome = await saveSceneEdit(deps, board, scene, aSceneFormValues({ step: '2' }));
    expect(outcome).toEqual({ kind: 'saved' });
    expect(moveScene.commands).toHaveLength(1);
  });
});
