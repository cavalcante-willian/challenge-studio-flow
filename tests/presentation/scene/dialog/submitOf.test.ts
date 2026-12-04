import { describe, expect, it } from 'vitest';

import { submitOf } from '@/presentation/scene/dialog/submitOf';

import { aBoard } from '@tests/support/factories/aBoard';
import { aSaveDeps } from '@tests/support/factories/aSaveDeps';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneFormValues } from '@tests/support/factories/aSceneFormValues';

const board = aBoard();

describe('presentation · scene · dialog · submitOf', () => {
  it('com uma cena aberta, edita essa cena e não cria nada', async () => {
    const { deps, updateScene, createScene } = aSaveDeps();
    const scene = aScene();
    await submitOf({ kind: 'editing', scene }, deps, board, aSceneFormValues({ title: 'Partida' }));
    expect([updateScene.commands.length, createScene.commands.length]).toEqual([1, 0]);
  });

  it('com a criação aberta, cria a cena e não edita nada', async () => {
    const { deps, updateScene, createScene } = aSaveDeps();
    await submitOf({ kind: 'creating' }, deps, board, aSceneFormValues());
    expect([updateScene.commands.length, createScene.commands.length]).toEqual([0, 1]);
  });

  it('com o diálogo fechado, não há o que enviar, e nada é pedido', async () => {
    const { deps, updateScene, createScene, moveScene } = aSaveDeps();
    const outcome = await submitOf({ kind: 'closed' }, deps, board, aSceneFormValues());
    expect(outcome).toEqual({ kind: 'saved' });
    expect([updateScene.commands, createScene.commands, moveScene.commands]).toEqual([[], [], []]);
  });
});
