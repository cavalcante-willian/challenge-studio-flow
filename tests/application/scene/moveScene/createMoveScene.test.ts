import { describe, expect, it } from 'vitest';

import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { sceneDropTarget } from '@/domain/board/placement/sceneDropTarget';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { scenePlacementSaverFake } from '@tests/fakes/scenePlacementSaverFake';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { outcomeOf } from '@tests/support/outcomeOf';

const moving = aScene({ id: aSceneId('a'), step: 2, position: aPosition(1024) });
const nextColumn = aColumnOf(3, [
  ['x', 1024],
  ['y', 2048],
]);

describe('application · scene · moveScene · createMoveScene', () => {
  it('avança a cena para o fim da próxima etapa e grava a etapa e a posição novas', async () => {
    const saver = scenePlacementSaverFake();
    const move = createMoveScene({ saver });
    const result = await move({ scene: moving, target: columnDropTarget(nextColumn) });
    expect(outcomeOf(result)).toEqual({ value: { ...moving, step: 3, position: 3072 } });
    expect(saver.saved).toEqual([{ ...moving, step: 3, position: 3072 }]);
  });

  it('reordena na mesma etapa, trocando só a posição', async () => {
    const column = aColumnOf(2, [
      ['a', 1024],
      ['b', 2048],
      ['c', 3072],
    ]);
    const under = column.scenes.filter((scene) => scene.id === 'c')[0] ?? aScene();
    const saver = scenePlacementSaverFake();
    const result = await createMoveScene({ saver })({
      scene: moving,
      target: sceneDropTarget(column, under),
    });
    expect(outcomeOf(result)).toEqual({ value: { ...moving, position: 4096 } });
  });

  it('devolve a cena como o servidor a confirmou, e não a que foi enviada', async () => {
    const confirmed = { ...moving, step: 3 as const, position: aPosition(3000) };
    const saver = scenePlacementSaverFake(() => success(confirmed));
    const result = await createMoveScene({ saver })({
      scene: moving,
      target: columnDropTarget(nextColumn),
    });
    expect(outcomeOf(result)).toEqual({ value: confirmed });
  });

  it('não altera a cena recebida', async () => {
    const before = { ...moving };
    await createMoveScene({ saver: scenePlacementSaverFake() })({
      scene: moving,
      target: columnDropTarget(nextColumn),
    });
    expect(moving).toEqual(before);
  });

  it('recusa pular etapa com InvalidTransition, sem gravar nada', async () => {
    const saver = scenePlacementSaverFake();
    const farColumn = aColumnOf(4, [['z', 1024]]);
    const result = await createMoveScene({ saver })({
      scene: moving,
      target: columnDropTarget(farColumn),
    });
    expect(outcomeOf(result)).toEqual({ error: invalidTransitionError(2, 4) });
    expect(saver.saved).toEqual([]);
  });

  it('recusa voltar etapa com InvalidTransition, sem gravar nada', async () => {
    const saver = scenePlacementSaverFake();
    const result = await createMoveScene({ saver })({
      scene: moving,
      target: columnDropTarget(aColumnOf(1, [])),
    });
    expect(outcomeOf(result)).toEqual({ error: invalidTransitionError(2, 1) });
    expect(saver.saved).toEqual([]);
  });

  it('devolve NoRoomForPosition quando as vizinhas estão coladas, sem gravar nada', async () => {
    const tight = aColumnOf(3, [
      ['x', 1024],
      ['y', 1025],
    ]);
    const under = tight.scenes.filter((scene) => scene.id === 'y')[0] ?? aScene();
    const saver = scenePlacementSaverFake();
    const result = await createMoveScene({ saver })({
      scene: moving,
      target: sceneDropTarget(tight, under),
    });
    expect(outcomeOf(result)).toEqual({ error: noRoomForPositionError() });
    expect(saver.saved).toEqual([]);
  });

  it.each([
    ['a cena não existe mais', sceneNotFoundError(moving.id)],
    ['a rede falha', networkFailureError()],
    ['o status é inesperado', unexpectedStatusError(500)],
    ['a resposta vem mal formada', malformedResponseError()],
  ])('devolve a falha do servidor quando %s', async (_when, error) => {
    const saver = scenePlacementSaverFake(() => failure(error));
    const result = await createMoveScene({ saver })({
      scene: moving,
      target: columnDropTarget(nextColumn),
    });
    expect(outcomeOf(result)).toEqual({ error });
    expect(saver.saved).toHaveLength(1);
  });
});
