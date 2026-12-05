import { describe, expect, it } from 'vitest';

import { type MoveSceneError } from '@/application/scene/moveScene/MoveSceneError';
import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { sceneDropTarget } from '@/domain/board/placement/sceneDropTarget';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { scenePlacementSaverFake } from '@tests/fakes/scenePlacementSaverFake';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSteps } from '@tests/support/factories/aSteps';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const steps = aSteps();
const moving = aScene({ id: aSceneId('a'), step: 2, position: aPosition(1024) });
const nextColumn = aColumnOf(3, [
  ['x', 1024],
  ['y', 2048],
]);

const AT = anInstant('2026-12-01T10:00:00.000Z');

const setup = (saver = scenePlacementSaverFake()) => {
  const log = logRecorderFake();
  const instants = instantSourceFake(AT);
  return { saver, log, move: createMoveScene({ saver, log, ids: idSourceFake(), instants }) };
};

const plainValueOf = (result: Result<Scene, MoveSceneError>): unknown =>
  result.resolve(plainScene, () => undefined);

describe('application · scene · moveScene · createMoveScene', () => {
  describe('o movimento', () => {
    it('avança a cena para o fim da próxima etapa e grava a etapa e a posição novas', async () => {
      const { saver, move } = setup();
      const result = await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      const expected = { ...plainScene(moving), step: 3, position: 3072, updatedAt: AT };
      expect(plainValueOf(result)).toEqual(expected);
      expect(saver.saved.map(plainScene)).toEqual([expected]);
    });

    it('carimba a atualização com o instante da porta e deixa o de criação', async () => {
      const created = recordedStamp(anInstant('2026-01-02T03:04:05.006Z'));
      const { saver, move } = setup();
      await move({
        scene: aScene({ ...moving, createdAt: created }),
        steps,
        target: columnDropTarget(nextColumn),
      });
      expect(saver.saved.map(plainScene)).toMatchObject([
        { createdAt: '2026-01-02T03:04:05.006Z', updatedAt: AT },
      ]);
    });

    it('não grava nada, nem carimbo, quando o movimento é recusado', async () => {
      const { saver, move } = setup();
      await move({ scene: moving, steps, target: columnDropTarget(aColumnOf(1, [])) });
      expect(saver.saved).toEqual([]);
    });

    it('reordena na mesma etapa, trocando só a posição', async () => {
      const column = aColumnOf(2, [
        ['a', 1024],
        ['b', 2048],
        ['c', 3072],
      ]);
      const under = column.scenes.filter((scene) => scene.id === 'c')[0] ?? aScene();
      const { move } = setup();
      const result = await move({ scene: moving, steps, target: sceneDropTarget(column, under) });
      expect(plainValueOf(result)).toEqual({
        ...plainScene(moving),
        position: 4096,
        updatedAt: AT,
      });
    });

    it('devolve a cena como o servidor a confirmou, e não a que foi enviada', async () => {
      const confirmed = { ...moving, step: 3 as const, position: aPosition(3000) };
      const { move } = setup(scenePlacementSaverFake(() => success(confirmed)));
      const result = await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(outcomeOf(result)).toEqual({ value: confirmed });
    });

    it('não altera a cena recebida', async () => {
      const before = { ...moving };
      const { move } = setup();
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(moving).toEqual(before);
    });
  });

  describe('as recusas antes de gravar', () => {
    it('recusa pular etapa com InvalidTransition, sem gravar nada', async () => {
      const { saver, move } = setup();
      const farColumn = aColumnOf(4, [['z', 1024]]);
      const result = await move({ scene: moving, steps, target: columnDropTarget(farColumn) });
      expect(outcomeOf(result)).toEqual({ error: invalidTransitionError(2, 4) });
      expect(saver.saved).toEqual([]);
    });

    it('recusa voltar etapa com InvalidTransition, sem gravar nada', async () => {
      const { saver, move } = setup();
      const result = await move({
        scene: moving,
        steps,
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
      const { saver, move } = setup();
      const result = await move({ scene: moving, steps, target: sceneDropTarget(tight, under) });
      expect(outcomeOf(result)).toEqual({ error: noRoomForPositionError() });
      expect(saver.saved).toEqual([]);
    });
  });

  describe('as respostas do servidor', () => {
    it.each([
      ['a cena não existe mais', sceneNotFoundError(moving.id)],
      ['a rede falha', networkFailureError()],
      ['o status é inesperado', unexpectedStatusError(500)],
      ['a resposta vem mal formada', malformedResponseError()],
    ])('devolve a falha como veio quando %s', async (_when, error) => {
      const { saver, move } = setup(scenePlacementSaverFake(() => failure(error)));
      const result = await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(outcomeOf(result)).toEqual({ error });
      expect(saver.saved).toHaveLength(1);
    });
  });

  describe('o gesto e o log', () => {
    it('cria um ActionId por gesto e o entrega à porta de gravação', async () => {
      const saver = scenePlacementSaverFake();
      const move = createMoveScene({
        saver,
        log: logRecorderFake(),
        ids: idSourceFake('gesto'),
        instants: instantSourceFake(AT),
      });
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(saver.actionIds).toEqual(['gesto-1', 'gesto-2']);
    });

    it('registra scene.moved em info quando o servidor confirma, com o ActionId', async () => {
      const { saver, log, move } = setup();
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(log.events).toEqual([
        {
          level: 'info',
          event: 'scene.moved',
          fields: { actionId: 'action-1', sceneId: 'a', from: 2, to: 3 },
        },
      ]);
      expect(saver.actionIds).toEqual(['action-1']);
    });

    it('registra o to com a etapa que o servidor confirmou', async () => {
      const confirmed = { ...moving, step: 3 as const, position: aPosition(3000) };
      const { log, move } = setup(scenePlacementSaverFake(() => success(confirmed)));
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(log.events[0]?.fields).toMatchObject({ from: 2, to: 3 });
    });

    it.each([
      ['uma etapa pulada', columnDropTarget(aColumnOf(4, [])), 'SFL-REG-STP-001', 'info'],
      ['uma etapa que volta', columnDropTarget(aColumnOf(1, [])), 'SFL-REG-STP-001', 'info'],
    ])(
      'registra scene.move_rejected em info quando a regra recusa %s, sem gravar',
      async (_what, target, code, level) => {
        const { saver, log, move } = setup();
        await move({ scene: moving, steps, target });
        expect(log.events).toEqual([
          {
            level,
            event: 'scene.move_rejected',
            fields: { actionId: 'action-1', sceneId: 'a', code, category: 'rule-violation' },
          },
        ]);
        expect(saver.saved).toEqual([]);
      },
    );

    it.each([
      ['a cena não existe mais', sceneNotFoundError(moving.id), 'warn', 'not-found'],
      ['a rede falha', networkFailureError(), 'error', 'integration'],
      ['o status é inesperado', unexpectedStatusError(500), 'error', 'integration'],
      ['a resposta vem mal formada', malformedResponseError(), 'error', 'integration'],
    ])(
      'registra scene.move_rejected no nível da categoria quando %s',
      async (_when, error, level, category) => {
        const { log, move } = setup(scenePlacementSaverFake(() => failure(error)));
        await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
        expect(log.events).toEqual([
          {
            level,
            event: 'scene.move_rejected',
            fields: { actionId: 'action-1', sceneId: 'a', code: error.code, category },
          },
        ]);
      },
    );

    it('registra um evento só por gesto, e só os campos combinados', async () => {
      const { log, move } = setup();
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(log.events).toHaveLength(1);
      expect(log.events.flatMap(({ fields }) => Object.keys(fields)).sort()).toEqual([
        'actionId',
        'from',
        'sceneId',
        'to',
      ]);
    });

    it('não põe a mensagem do erro nem a cena inteira no log', async () => {
      const error = sceneNotFoundError(moving.id);
      const { log, move } = setup(scenePlacementSaverFake(() => failure(error)));
      await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      const logged = JSON.stringify(log.events);
      expect(logged).not.toContain(error.message);
      expect(logged).not.toContain('position');
    });

    it('não altera o resultado ao registrá-lo', async () => {
      const error = networkFailureError();
      const { move } = setup(scenePlacementSaverFake(() => failure(error)));
      const result = await move({ scene: moving, steps, target: columnDropTarget(nextColumn) });
      expect(outcomeOf(result)).toEqual({ error });
    });
  });
});
