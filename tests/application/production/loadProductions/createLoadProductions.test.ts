import { describe, expect, it } from 'vitest';

// editorconfig-checker-disable-next-line
import { createLoadProductions } from '@/application/production/loadProductions/createLoadProductions';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { productionFetcherFake } from '@tests/fakes/productionFetcherFake';
import { anAbortedSignal } from '@tests/support/async/anAbortedSignal';
import { anActiveSignal } from '@tests/support/async/anActiveSignal';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { outcomeOf } from '@tests/support/outcomeOf';

const setup = (fetcher = productionFetcherFake()) => {
  const log = logRecorderFake();
  return { fetcher, log, load: createLoadProductions({ fetcher, log, ids: idSourceFake() }) };
};

const productions = [
  aProduction({ id: aProductionId('2'), name: 'Segunda' }),
  aProduction({ id: aProductionId('1'), name: 'Primeira' }),
];

describe('application · production · loadProductions · createLoadProductions', () => {
  describe('a busca', () => {
    it('devolve as produções como o servidor as entregou, na mesma ordem', async () => {
      const { load } = setup(productionFetcherFake(() => success(productions)));
      expect(outcomeOf(await load(anActiveSignal()))).toEqual({ value: productions });
    });

    it('devolve nenhuma produção como uma lista vazia, e não como erro', async () => {
      const { load } = setup(productionFetcherFake(() => success([])));
      expect(outcomeOf(await load(anActiveSignal()))).toEqual({ value: [] });
    });

    it.each([networkFailureError(), unexpectedStatusError(500)])(
      'devolve a falha como veio (%s)',
      async (error) => {
        const { load } = setup(productionFetcherFake(() => failure(error)));
        expect(outcomeOf(await load(anActiveSignal()))).toEqual({ error });
      },
    );

    it('entrega ao servidor o ActionId do gesto e o mesmo sinal que recebeu', async () => {
      const signal = anActiveSignal();
      const { fetcher, load } = setup();
      await load(signal);
      expect(fetcher.actionIds).toEqual(['action-1']);
      expect(fetcher.signals).toEqual([signal]);
    });
  });

  describe('o log', () => {
    it('registra um evento só, productions.loaded, quando as produções chegam', async () => {
      const { log, load } = setup(productionFetcherFake(() => success(productions)));
      await load(anActiveSignal());
      expect(log.events).toEqual([
        { level: 'info', event: 'productions.loaded', fields: { actionId: 'action-1', count: 2 } },
      ]);
    });

    it('registra productions.load_failed, com o mesmo ActionId, quando falha', async () => {
      const { log, load } = setup(productionFetcherFake(() => failure(networkFailureError())));
      await load(anActiveSignal());
      expect(log.events).toEqual([
        {
          level: 'error',
          event: 'productions.load_failed',
          fields: { actionId: 'action-1', code: 'SFL-INT-NET-001', category: 'integration' },
        },
      ]);
    });

    it('com o sinal abortado, registra só productions.load_superseded', async () => {
      const { log, load } = setup();
      await load(anAbortedSignal());
      expect(log.events).toEqual([
        {
          level: 'debug',
          event: 'productions.load_superseded',
          fields: { actionId: 'action-1' },
        },
      ]);
    });

    it('com o sinal abortado, a falha também não vira evento de erro', async () => {
      const { log, load } = setup(productionFetcherFake(() => failure(networkFailureError())));
      await load(anAbortedSignal());
      expect(log.events.map(({ event }) => event)).toEqual(['productions.load_superseded']);
    });

    it('com o sinal abortado, devolve o resultado como veio, para quem cancelou', async () => {
      const { load } = setup(productionFetcherFake(() => success(productions)));
      expect(outcomeOf(await load(anAbortedSignal()))).toEqual({ value: productions });
    });
  });
});
