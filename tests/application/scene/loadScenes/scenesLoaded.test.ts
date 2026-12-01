import { describe, expect, it } from 'vitest';

import { scenesLoaded } from '@/application/scene/loadScenes/scenesLoaded';
import { newActionId } from '@/domain/action/newActionId';
import { makeBrand } from '@/domain/value/makeBrand';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePage } from '@tests/support/factories/aScenePage';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';

describe('application · scene · loadScenes · scenesLoaded', () => {
  it('registra scenes.loaded em info, com o gesto, a coluna, quantas vieram e o total', () => {
    const log = logRecorderFake();
    const page = aScenePage({
      scenes: [aScene({ id: aSceneId('a') }), aScene({ id: aSceneId('b') })],
      total: makeBrand<number, 'TotalCount'>(47),
    });
    scenesLoaded(log, newActionId(idSourceFake('gesto')), aScenePageQuery({ step: 3 }), page);
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'scenes.loaded',
        fields: { actionId: 'gesto-1', step: 3, count: 2, total: 47 },
      },
    ]);
  });

  it('registra uma coluna vazia com contagem e total zero', () => {
    const log = logRecorderFake();
    scenesLoaded(log, newActionId(idSourceFake()), aScenePageQuery(), aScenePage());
    expect(log.events[0]?.fields).toMatchObject({ count: 0, total: 0 });
  });

  it('nunca leva as cenas, só a contagem', () => {
    const log = logRecorderFake();
    const page = aScenePage({ scenes: [aScene({ id: aSceneId('segredo-123') })] });
    scenesLoaded(log, newActionId(idSourceFake()), aScenePageQuery(), page);
    expect(JSON.stringify(log.events)).not.toContain('segredo-123');
  });
});
