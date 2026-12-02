import { describe, expect, it } from 'vitest';

import { sceneUpdated } from '@/application/scene/updateScene/sceneUpdated';
import { newActionId } from '@/domain/action/newActionId';
import { makeBrand } from '@/domain/value/makeBrand';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';

describe('application · scene · updateScene · sceneUpdated', () => {
  it('registra scene.updated em info, com o gesto, a cena e os nomes dos campos', () => {
    const log = logRecorderFake();
    sceneUpdated(
      log,
      newActionId(idSourceFake('gesto')),
      aScene({ id: aSceneId('7') }),
      aSceneChanges(),
    );
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'scene.updated',
        fields: { actionId: 'gesto-1', sceneId: '7', fields: 'episode,title' },
      },
    ]);
  });

  it('nunca leva os valores, só os nomes dos campos', () => {
    const log = logRecorderFake();
    const changes = aSceneChanges({
      recordLocation: makeBrand<string, 'RecordLocation'>('Casa X'),
    });
    sceneUpdated(log, newActionId(idSourceFake()), aScene(), changes);
    const logged = JSON.stringify(log.events);
    expect(logged).not.toContain('Novo título');
    expect(logged).not.toContain('Casa X');
  });
});
