import { describe, expect, it } from 'vitest';

import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { moveStep } from '@/presentation/scene/save/moveStep';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aSaveDeps } from '@tests/support/factories/aSaveDeps';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = aScene({ id: aSceneId('a'), step: 1 });
const board = aBoard([aColumnOf(1, [['a', 1024]]), aColumnOf(2, [['b', 1024]])]);

describe('presentation · scene · save · moveStep', () => {
  it('na mesma etapa, não há o que mover, e nada é pedido', async () => {
    const { deps, moveScene, saved } = aSaveDeps();
    expect(await moveStep(deps, board, scene, '1')).toEqual({ kind: 'saved' });
    expect([moveScene.commands, saved]).toEqual([[], []]);
  });

  it('na etapa seguinte, move a cena e conta ao quadro a cena do servidor', async () => {
    const confirmed = aScene({ id: aSceneId('a'), step: 2, position: aPosition(2048) });
    const { deps, moveScene, saved } = aSaveDeps({
      move: () => Promise.resolve(success(confirmed)),
    });
    expect(await moveStep(deps, board, scene, '2')).toEqual({ kind: 'saved' });
    expect(moveScene.commands.map(({ scene: moved }) => moved)).toEqual([scene]);
    expect(saved).toEqual([confirmed]);
  });

  it('a falha do movimento devolve a mensagem do erro e não conta nada ao quadro', async () => {
    const error = invalidTransitionError(1, 3);
    const { deps, saved } = aSaveDeps({ move: () => Promise.resolve(failure(error)) });
    expect(await moveStep(deps, board, scene, '2')).toEqual({
      kind: 'failed',
      message: error.message,
    });
    expect(saved).toEqual([]);
  });

  it.each(['', '9', 'x'])(
    'a etapa %j não existe: falha sem pedir nada ao servidor',
    async (step) => {
      const { deps, moveScene } = aSaveDeps();
      const outcome = await moveStep(deps, board, scene, step);
      expect(outcome.kind).toBe('failed');
      expect(moveScene.commands).toEqual([]);
    },
  );
});
