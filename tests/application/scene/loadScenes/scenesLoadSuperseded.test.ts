import { describe, expect, it } from 'vitest';

import { scenesLoadSuperseded } from '@/application/scene/loadScenes/scenesLoadSuperseded';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';

describe('application · scene · loadScenes · scenesLoadSuperseded', () => {
  it('registra scenes.load_superseded em debug, com o gesto e a coluna', () => {
    const log = logRecorderFake();
    scenesLoadSuperseded(log, newActionId(idSourceFake('gesto')), aScenePageQuery({ step: 4 }));
    expect(log.events).toEqual([
      {
        level: 'debug',
        event: 'scenes.load_superseded',
        fields: { actionId: 'gesto-1', step: 4 },
      },
    ]);
  });

  it('não é um evento de erro: um pedido superado não é falha', () => {
    const log = logRecorderFake();
    scenesLoadSuperseded(log, newActionId(idSourceFake()), aScenePageQuery());
    expect(log.events.map(({ level }) => level)).toEqual(['debug']);
  });
});
