import { describe, expect, it } from 'vitest';

import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type StepId } from '@/domain/step/StepId';
import { counterIdSource } from '@/presentation/board/counterIdSource';
import { type MoveIntent } from '@/presentation/board/dnd/MoveIntent';
import { runMove } from '@/presentation/board/runMove';
import { type BoardAction } from '@/presentation/board/state/BoardAction';

import { moveSceneFake } from '@tests/fakes/moveSceneFake';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSteps } from '@tests/support/factories/aSteps';

const scene = aScene({ id: aSceneId('a'), step: 1 });
const intent: MoveIntent = {
  scene,
  target: columnDropTarget(aColumnOf(2, [])),
  placement: { step: 2, position: aPosition(1024) },
};

const setup = (moveScene = moveSceneFake()) => {
  const dispatched: BoardAction[] = [];
  const reloaded: StepId[] = [];
  const deps = {
    moveScene,
    steps: aSteps(),
    ids: counterIdSource('m'),
    dispatch: (action: BoardAction) => dispatched.push(action),
    reload: (step: StepId) => reloaded.push(step),
  };
  return { moveScene, dispatched, reloaded, run: () => runMove(deps, intent) };
};

describe('presentation · board · runMove', () => {
  it('mostra o movimento na hora, como pendente, com o lugar do alvo', async () => {
    const { dispatched, run } = setup();
    await run();
    expect(dispatched[0]).toEqual({
      kind: 'moveRequested',
      move: { id: 'm-1', sceneId: 'a', placement: intent.placement },
    });
  });

  it('entrega ao caso de uso a cena e o alvo', async () => {
    const { moveScene, run } = setup();
    await run();
    expect(moveScene.commands).toEqual([{ scene, target: intent.target, steps: aSteps() }]);
  });

  it('quando o servidor confirma, conta a cena que ele devolveu e não recarrega nada', async () => {
    const confirmed = aScene({ id: aSceneId('a'), step: 2, position: aPosition(1536) });
    const { dispatched, reloaded, run } = setup(
      moveSceneFake(() => Promise.resolve(success(confirmed))),
    );
    await run();
    expect(dispatched[1]).toEqual({ kind: 'moveSucceeded', id: 'm-1', scene: confirmed });
    expect(reloaded).toEqual([]);
  });

  it('quando a gravação falha, conta o erro e recarrega a origem e o destino', async () => {
    const error = networkFailureError();
    const { dispatched, reloaded, run } = setup(
      moveSceneFake(() => Promise.resolve(failure(error))),
    );
    await run();
    expect(dispatched[1]).toEqual({ kind: 'moveRefused', id: 'm-1', message: error.message });
    expect(reloaded).toEqual([1, 2]);
  });

  it('uma falha de regra do caso de uso também desfaz o pendente', async () => {
    const error = invalidTransitionError(1, 3);
    const { dispatched, run } = setup(moveSceneFake(() => Promise.resolve(failure(error))));
    await run();
    expect(dispatched.map(({ kind }) => kind)).toEqual(['moveRequested', 'moveRefused']);
  });

  it('reordenar na mesma etapa recarrega uma coluna só', async () => {
    const same: MoveIntent = { ...intent, placement: { step: 1, position: aPosition(2048) } };
    const dispatched: BoardAction[] = [];
    const reloaded: StepId[] = [];
    await runMove(
      {
        moveScene: moveSceneFake(() => Promise.resolve(failure(networkFailureError()))),
        steps: aSteps(),
        ids: counterIdSource('m'),
        dispatch: (action) => dispatched.push(action),
        reload: (step) => reloaded.push(step),
      },
      same,
    );
    expect(reloaded).toEqual([1]);
  });
});
