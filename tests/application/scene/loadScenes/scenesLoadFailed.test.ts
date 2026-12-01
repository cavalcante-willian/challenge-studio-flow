import { describe, expect, it } from 'vitest';

import { scenesLoadFailed } from '@/application/scene/loadScenes/scenesLoadFailed';
import { newActionId } from '@/domain/action/newActionId';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';

describe('application · scene · loadScenes · scenesLoadFailed', () => {
  it.each<[string, SceneGatewayError, string]>([
    ['NetworkFailure', networkFailureError(), 'error'],
    ['UnexpectedStatus', unexpectedStatusError(500), 'error'],
    ['MalformedResponse', malformedResponseError(), 'error'],
    ['SceneNotFound', sceneNotFoundError(aSceneId('1')), 'warn'],
  ])('registra %s no nível da categoria (%s)', (_name, error, level) => {
    const log = logRecorderFake();
    scenesLoadFailed(log, newActionId(idSourceFake('gesto')), aScenePageQuery({ step: 4 }), error);
    expect(log.events).toEqual([
      {
        level,
        event: 'scenes.load_failed',
        fields: { actionId: 'gesto-1', step: 4, code: error.code, category: error.category },
      },
    ]);
  });

  it('nunca leva a mensagem do erro', () => {
    const log = logRecorderFake();
    const error = networkFailureError();
    scenesLoadFailed(log, newActionId(idSourceFake()), aScenePageQuery(), error);
    expect(JSON.stringify(log.events)).not.toContain(error.message);
  });
});
