import { describe, expect, it } from 'vitest';

import { sceneMoveRejected } from '@/application/scene/moveScene/sceneMoveRejected';
import { newActionId } from '@/domain/action/newActionId';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = aScene({ id: aSceneId('7') });

describe('application · scene · moveScene · sceneMoveRejected', () => {
  it.each([
    ['InvalidTransition', invalidTransitionError(1, 3), 'info', 'rule-violation'],
    ['NoRoomForPosition', noRoomForPositionError(), 'info', 'rule-violation'],
    ['InvalidPosition', invalidPositionError(), 'info', 'validation'],
    ['SceneNotFound', sceneNotFoundError(scene.id), 'warn', 'not-found'],
    ['NetworkFailure', networkFailureError(), 'error', 'integration'],
    ['UnexpectedStatus', unexpectedStatusError(500), 'error', 'integration'],
    ['MalformedResponse', malformedResponseError(), 'error', 'integration'],
  ])(
    'registra %s no nível da categoria, com o código e a categoria',
    (_name, error, level, category) => {
      const log = logRecorderFake();
      sceneMoveRejected(log, newActionId(idSourceFake('gesto')), scene, error);
      expect(log.events).toEqual([
        {
          level,
          event: 'scene.move_rejected',
          fields: { actionId: 'gesto-1', sceneId: '7', code: error.code, category },
        },
      ]);
    },
  );

  it('não leva a mensagem do erro, que vai para a pessoa e não para o log', () => {
    const log = logRecorderFake();
    const error = networkFailureError();
    sceneMoveRejected(log, newActionId(idSourceFake()), scene, error);
    expect(JSON.stringify(log.events)).not.toContain(error.message);
  });

  it('não leva o status nem o id que o erro guarda, só o código', () => {
    const log = logRecorderFake();
    sceneMoveRejected(log, newActionId(idSourceFake()), scene, unexpectedStatusError(503));
    expect(log.events.flatMap(({ fields }) => Object.keys(fields)).sort()).toEqual([
      'actionId',
      'category',
      'code',
      'sceneId',
    ]);
  });
});
