import { describe, expect, it } from 'vitest';

// editorconfig-checker-disable-next-line
import { productionsLoadSuperseded } from '@/application/production/loadProductions/productionsLoadSuperseded';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';

describe('application · production · loadProductions · productionsLoadSuperseded', () => {
  it('registra productions.load_superseded em debug, só com o gesto', () => {
    const log = logRecorderFake();
    productionsLoadSuperseded(log, newActionId(idSourceFake('gesto')));
    expect(log.events).toEqual([
      {
        level: 'debug',
        event: 'productions.load_superseded',
        fields: { actionId: 'gesto-1' },
      },
    ]);
  });

  it('não é um evento de erro: uma busca superada não é falha', () => {
    const log = logRecorderFake();
    productionsLoadSuperseded(log, newActionId(idSourceFake()));
    expect(log.events.map(({ level }) => level)).toEqual(['debug']);
  });
});
