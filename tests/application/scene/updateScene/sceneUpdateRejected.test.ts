import { describe, expect, it } from 'vitest';

import { sceneUpdateRejected } from '@/application/scene/updateScene/sceneUpdateRejected';
import { newActionId } from '@/domain/action/newActionId';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = aScene({ id: aSceneId('7') });

describe('application · scene · updateScene · sceneUpdateRejected', () => {
  it.each<[string, SceneGatewayError, string]>([
    ['NetworkFailure', networkFailureError(), 'error'],
    ['UnexpectedStatus', unexpectedStatusError(500), 'error'],
    ['MalformedResponse', malformedResponseError(), 'error'],
    ['SceneNotFound', sceneNotFoundError(scene.id), 'warn'],
  ])('registra %s no nível da categoria (%s)', (_name, error, level) => {
    const log = logRecorderFake();
    sceneUpdateRejected(log, newActionId(idSourceFake('gesto')), scene, aSceneChanges(), error);
    expect(log.events).toEqual([
      {
        level,
        event: 'scene.update_rejected',
        fields: {
          actionId: 'gesto-1',
          sceneId: '7',
          code: error.code,
          category: error.category,
          fields: 'episode,title',
        },
      },
    ]);
  });

  it('nunca leva a mensagem do erro nem os valores da edição', () => {
    const log = logRecorderFake();
    const error = networkFailureError();
    sceneUpdateRejected(log, newActionId(idSourceFake()), scene, aSceneChanges(), error);
    const logged = JSON.stringify(log.events);
    expect(logged).not.toContain(error.message);
    expect(logged).not.toContain('Novo título');
  });
});
