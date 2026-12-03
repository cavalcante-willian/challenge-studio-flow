import { describe, expect, it } from 'vitest';

// editorconfig-checker-disable-next-line
import { productionsLoadFailed } from '@/application/production/loadProductions/productionsLoadFailed';
import { newActionId } from '@/domain/action/newActionId';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';

describe('application · production · loadProductions · productionsLoadFailed', () => {
  it.each<[string, ProductionGatewayError]>([
    ['NetworkFailure', networkFailureError()],
    ['UnexpectedStatus', unexpectedStatusError(500)],
    ['MalformedResponse', malformedResponseError()],
  ])('registra %s em error, com o gesto, o código e a categoria', (_name, error) => {
    const log = logRecorderFake();
    productionsLoadFailed(log, newActionId(idSourceFake('gesto')), error);
    expect(log.events).toEqual([
      {
        level: 'error',
        event: 'productions.load_failed',
        fields: { actionId: 'gesto-1', code: error.code, category: error.category },
      },
    ]);
  });

  it('nunca leva a mensagem do erro', () => {
    const log = logRecorderFake();
    const error = networkFailureError();
    productionsLoadFailed(log, newActionId(idSourceFake()), error);
    expect(JSON.stringify(log.events)).not.toContain(error.message);
  });
});
