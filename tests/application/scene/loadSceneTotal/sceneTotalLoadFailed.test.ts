import { describe, expect, it } from 'vitest';

import { sceneTotalLoadFailed } from '@/application/scene/loadSceneTotal/sceneTotalLoadFailed';
import { newActionId } from '@/domain/action/newActionId';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSceneId } from '@tests/support/factories/aSceneId';

describe('application · scene · loadSceneTotal · sceneTotalLoadFailed', () => {
  it.each<[string, SceneGatewayError, string]>([
    ['NetworkFailure', networkFailureError(), 'error'],
    ['UnexpectedStatus', unexpectedStatusError(500), 'error'],
    ['MalformedResponse', malformedResponseError(), 'error'],
    ['SceneNotFound', sceneNotFoundError(aSceneId('1')), 'warn'],
  ])('registra %s no nível da categoria (%s)', (_name, error, level) => {
    const log = logRecorderFake();
    sceneTotalLoadFailed(log, newActionId(idSourceFake('gesto')), aProductionId('4'), error);
    expect(log.events).toEqual([
      {
        level,
        event: 'scenes.total_load_failed',
        fields: {
          actionId: 'gesto-1',
          productionId: '4',
          code: error.code,
          category: error.category,
        },
      },
    ]);
  });

  it('nunca leva a mensagem do erro', () => {
    const log = logRecorderFake();
    const error = networkFailureError();
    sceneTotalLoadFailed(log, newActionId(idSourceFake()), aProductionId('4'), error);
    expect(JSON.stringify(log.events)).not.toContain(error.message);
  });
});
