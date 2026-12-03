import { describe, expect, it } from 'vitest';

import { sceneCreated } from '@/application/scene/createScene/sceneCreated';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

describe('application · scene · createScene · sceneCreated', () => {
  it('registra scene.created em info, com o gesto, a cena e a etapa em que nasceu', () => {
    const log = logRecorderFake();
    sceneCreated(log, newActionId(idSourceFake('gesto')), aScene({ id: aSceneId('nova') }));
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'scene.created',
        fields: { actionId: 'gesto-1', sceneId: 'nova', step: 1 },
      },
    ]);
  });

  it('nunca leva o título nem os outros campos que a pessoa escreveu', () => {
    const log = logRecorderFake();
    sceneCreated(log, newActionId(idSourceFake()), aScene());
    expect(JSON.stringify(log.events)).not.toContain('Cena');
  });
});
