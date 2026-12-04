import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { saveNewScene } from '@/presentation/scene/save/saveNewScene';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSaveDeps } from '@tests/support/factories/aSaveDeps';
import { aSceneFormValues } from '@tests/support/factories/aSceneFormValues';

const board = aBoard([aColumnOf(1, [['a', 1024]])]);

describe('presentation · scene · save · saveNewScene', () => {
  it('com os campos aceitos, cria a cena ao fim da primeira coluna e conta ao quadro', async () => {
    const { deps, createScene, saved } = aSaveDeps();
    const outcome = await saveNewScene(deps, board, aSceneFormValues({ title: 'Partida' }));
    expect(outcome).toEqual({ kind: 'saved' });
    expect(createScene.commands).toHaveLength(1);
    expect(createScene.commands[0]?.column).toBe(board[1]);
    expect(saved.map(({ title }) => title)).toEqual(['Partida']);
  });

  it('o domínio recusa os campos que não servem, todos de uma vez, sem pedir nada', async () => {
    const { deps, createScene, saved } = aSaveDeps();
    const outcome = await saveNewScene(deps, board, aSceneFormValues({ title: '', episode: '0' }));
    expect(outcome.kind).toBe('invalid');
    expect(outcome.kind === 'invalid' && Object.keys(outcome.fieldErrors).sort()).toEqual([
      'episode',
      'title',
    ]);
    expect([createScene.commands, saved]).toEqual([[], []]);
  });

  it('quando a gravação falha, devolve a mensagem do erro e não conta nada ao quadro', async () => {
    const error = networkFailureError();
    const { deps, saved } = aSaveDeps({ create: () => Promise.resolve(failure(error)) });
    const outcome = await saveNewScene(deps, board, aSceneFormValues());
    expect(outcome).toEqual({ kind: 'failed', message: error.message });
    expect(saved).toEqual([]);
  });
});
