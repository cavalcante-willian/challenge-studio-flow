import { describe, expect, it } from 'vitest';

import { sceneTotalLoaded } from '@/application/scene/loadSceneTotal/sceneTotalLoaded';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('application · scene · loadSceneTotal · sceneTotalLoaded', () => {
  it('registra scenes.total_loaded em info, com o gesto, a produção e o total', () => {
    const log = logRecorderFake();
    sceneTotalLoaded(log, newActionId(idSourceFake('gesto')), aProductionId('2'), aTotalCount(47));
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'scenes.total_loaded',
        fields: { actionId: 'gesto-1', productionId: '2', total: 47 },
      },
    ]);
  });

  it('registra uma produção sem cenas com o total zero', () => {
    const log = logRecorderFake();
    sceneTotalLoaded(log, newActionId(idSourceFake()), aProductionId('2'), aTotalCount(0));
    expect(log.events[0]?.fields).toMatchObject({ total: 0 });
  });
});
