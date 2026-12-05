import { describe, expect, it } from 'vitest';

// editorconfig-checker-disable-next-line
import { sceneTotalLoadSuperseded } from '@/application/scene/loadSceneTotal/sceneTotalLoadSuperseded';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aProductionId } from '@tests/support/factories/aProductionId';

describe('application · scene · loadSceneTotal · sceneTotalLoadSuperseded', () => {
  it('registra scenes.total_load_superseded em debug, com o gesto e a produção', () => {
    const log = logRecorderFake();
    sceneTotalLoadSuperseded(log, newActionId(idSourceFake('gesto')), aProductionId('4'));
    expect(log.events).toEqual([
      {
        level: 'debug',
        event: 'scenes.total_load_superseded',
        fields: { actionId: 'gesto-1', productionId: '4' },
      },
    ]);
  });

  it('não é um evento de erro: um pedido superado não é falha', () => {
    const log = logRecorderFake();
    sceneTotalLoadSuperseded(log, newActionId(idSourceFake()), aProductionId('4'));
    expect(log.events.map(({ level }) => level)).toEqual(['debug']);
  });
});
