import { describe, expect, it } from 'vitest';

import { createLoadSceneTotal } from '@/application/scene/loadSceneTotal/createLoadSceneTotal';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { sceneCounterFake } from '@tests/fakes/sceneCounterFake';
import { anAbortedSignal } from '@tests/support/async/anAbortedSignal';
import { anActiveSignal } from '@tests/support/async/anActiveSignal';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';
import { outcomeOf } from '@tests/support/outcomeOf';

const setup = (counter = sceneCounterFake()) => {
  const log = logRecorderFake();
  const loadSceneTotal = createLoadSceneTotal({ counter, log, ids: idSourceFake() });
  return { counter, log, loadSceneTotal };
};

const production = aProductionId('3');

describe('application · scene · loadSceneTotal · createLoadSceneTotal', () => {
  describe('a contagem', () => {
    it('devolve o total como o servidor o entregou', async () => {
      const { loadSceneTotal } = setup(sceneCounterFake(() => success(aTotalCount(47))));
      expect(outcomeOf(await loadSceneTotal(production, anActiveSignal()))).toEqual({
        value: 47,
      });
    });

    it('pede ao servidor a produção recebida, sem alterá-la', async () => {
      const { counter, loadSceneTotal } = setup();
      await loadSceneTotal(production, anActiveSignal());
      expect(counter.productions).toEqual(['3']);
    });

    it('uma produção sem cenas tem total zero, e não é erro', async () => {
      const { loadSceneTotal } = setup();
      expect(outcomeOf(await loadSceneTotal(production, anActiveSignal()))).toEqual({
        value: 0,
      });
    });
  });

  describe('as falhas do servidor', () => {
    it.each([networkFailureError(), unexpectedStatusError(500)])(
      'devolve a falha como veio (%s)',
      async (error) => {
        const { loadSceneTotal } = setup(sceneCounterFake(() => failure(error)));
        expect(outcomeOf(await loadSceneTotal(production, anActiveSignal()))).toEqual({
          error,
        });
      },
    );
  });

  describe('o gesto e o registro', () => {
    it('cria um ActionId por contagem e o entrega ao servidor', async () => {
      const { counter, loadSceneTotal } = setup();
      await loadSceneTotal(production, anActiveSignal());
      await loadSceneTotal(production, anActiveSignal());
      expect(counter.actionIds).toEqual(['action-1', 'action-2']);
    });

    it('registra um evento só por contagem, scenes.total_loaded, ao chegar', async () => {
      const { log, loadSceneTotal } = setup(sceneCounterFake(() => success(aTotalCount(5))));
      await loadSceneTotal(production, anActiveSignal());
      expect(log.events).toEqual([
        {
          level: 'info',
          event: 'scenes.total_loaded',
          fields: { actionId: 'action-1', productionId: '3', total: 5 },
        },
      ]);
    });

    it('registra scenes.total_load_failed, com o ActionId da contagem, ao falhar', async () => {
      const { counter, log, loadSceneTotal } = setup(
        sceneCounterFake(() => failure(networkFailureError())),
      );
      await loadSceneTotal(production, anActiveSignal());
      expect(log.events).toEqual([
        {
          level: 'error',
          event: 'scenes.total_load_failed',
          fields: {
            actionId: counter.actionIds[0],
            productionId: '3',
            code: 'SFL-INT-NET-001',
            category: 'integration',
          },
        },
      ]);
    });

    it('registrar não altera o resultado devolvido', async () => {
      const { loadSceneTotal } = setup(sceneCounterFake(() => failure(networkFailureError())));
      expect(outcomeOf(await loadSceneTotal(production, anActiveSignal()))).toEqual({
        error: networkFailureError(),
      });
    });
  });

  describe('o cancelamento', () => {
    it('entrega ao servidor o mesmo sinal que recebeu, para a requisição poder parar', async () => {
      const signal = anActiveSignal();
      const { counter, loadSceneTotal } = setup();
      await loadSceneTotal(production, signal);
      expect(counter.signals).toEqual([signal]);
    });

    it('com o sinal abortado, registra só scenes.total_load_superseded, não o total', async () => {
      const { log, loadSceneTotal } = setup(sceneCounterFake(() => success(aTotalCount(5))));
      await loadSceneTotal(production, anAbortedSignal());
      expect(log.events).toEqual([
        {
          level: 'debug',
          event: 'scenes.total_load_superseded',
          fields: { actionId: 'action-1', productionId: '3' },
        },
      ]);
    });

    it('com o sinal abortado, a falha também não vira evento de erro', async () => {
      const { log, loadSceneTotal } = setup(sceneCounterFake(() => failure(networkFailureError())));
      await loadSceneTotal(production, anAbortedSignal());
      expect(log.events.map(({ event }) => event)).toEqual(['scenes.total_load_superseded']);
    });

    it('com o sinal abortado, devolve o resultado como veio, para quem cancelou', async () => {
      const { loadSceneTotal } = setup(sceneCounterFake(() => success(aTotalCount(5))));
      expect(outcomeOf(await loadSceneTotal(production, anAbortedSignal()))).toEqual({
        value: 5,
      });
    });
  });
});
