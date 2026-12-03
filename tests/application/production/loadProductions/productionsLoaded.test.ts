import { describe, expect, it } from 'vitest';

import { productionsLoaded } from '@/application/production/loadProductions/productionsLoaded';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aProduction } from '@tests/support/factories/aProduction';

describe('application · production · loadProductions · productionsLoaded', () => {
  it('registra productions.loaded em info, com o gesto e quantas produções vieram', () => {
    const log = logRecorderFake();
    productionsLoaded(log, newActionId(idSourceFake('gesto')), [aProduction(), aProduction()]);
    expect(log.events).toEqual([
      { level: 'info', event: 'productions.loaded', fields: { actionId: 'gesto-1', count: 2 } },
    ]);
  });

  it('nunca leva o nome nem a descrição', () => {
    const log = logRecorderFake();
    productionsLoaded(log, newActionId(idSourceFake()), [aProduction()]);
    expect(JSON.stringify(log.events)).not.toContain('Renascer');
  });
});
