import { describe, expect, it } from 'vitest';

import { type CreateSceneError } from '@/application/scene/createScene/CreateSceneError';
import { sceneCreateRejected } from '@/application/scene/createScene/sceneCreateRejected';
import { newActionId } from '@/domain/action/newActionId';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';
import { invalidSceneIdError } from '@/domain/errors/validation/invalidSceneIdError';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';

describe('application · scene · createScene · sceneCreateRejected', () => {
  it.each<[string, CreateSceneError, string]>([
    ['NetworkFailure', networkFailureError(), 'error'],
    ['UnexpectedStatus', unexpectedStatusError(500), 'error'],
    ['MalformedResponse', malformedResponseError(), 'error'],
    ['NoRoomForPosition', noRoomForPositionError(), 'info'],
    ['InvalidPosition', invalidPositionError(), 'info'],
    ['InvalidSceneId', invalidSceneIdError(), 'info'],
  ])('registra %s no nível da categoria (%s)', (_name, error, level) => {
    const log = logRecorderFake();
    sceneCreateRejected(log, newActionId(idSourceFake('gesto')), error);
    expect(log.events).toEqual([
      {
        level,
        event: 'scene.create_rejected',
        fields: { actionId: 'gesto-1', code: error.code, category: error.category },
      },
    ]);
  });

  it('nunca leva a mensagem do erro', () => {
    const log = logRecorderFake();
    const error = networkFailureError();
    sceneCreateRejected(log, newActionId(idSourceFake()), error);
    expect(JSON.stringify(log.events)).not.toContain(error.message);
  });
});
