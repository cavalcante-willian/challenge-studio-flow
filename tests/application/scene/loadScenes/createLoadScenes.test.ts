import { describe, expect, it } from 'vitest';

import { createLoadScenes } from '@/application/scene/loadScenes/createLoadScenes';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';
import { makeBrand } from '@/domain/value/makeBrand';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { sceneFetcherFake } from '@tests/fakes/sceneFetcherFake';
import { anAbortedSignal } from '@tests/support/async/anAbortedSignal';
import { anActiveSignal } from '@tests/support/async/anActiveSignal';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePage } from '@tests/support/factories/aScenePage';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';
import { outcomeOf } from '@tests/support/outcomeOf';

const setup = (fetcher = sceneFetcherFake()) => {
  const log = logRecorderFake();
  const loadScenes = createLoadScenes({ fetcher, log, ids: idSourceFake() });
  return {
    fetcher,
    log,
    loadScenes,
    load: (query: ScenePageQuery) => loadScenes(query, anActiveSignal()),
  };
};

const page = aScenePage({
  scenes: [aScene({ id: aSceneId('a') }), aScene({ id: aSceneId('b') })],
  total: makeBrand<number, 'TotalCount'>(2),
});

describe('application · scene · loadScenes · createLoadScenes', () => {
  describe('a busca', () => {
    it('devolve a página como o servidor a entregou, com o total', async () => {
      const { load } = setup(sceneFetcherFake(() => success(page)));
      expect(outcomeOf(await load(aScenePageQuery()))).toEqual({ value: page });
    });

    it('pede ao servidor exatamente a consulta recebida, sem alterá-la', async () => {
      const query = aScenePageQuery({ step: 5 });
      const { fetcher, load } = setup();
      await load(query);
      expect(fetcher.queries).toEqual([query]);
    });

    it('devolve a coluna vazia como uma página sem cenas, e não como erro', async () => {
      const { load } = setup();
      expect(outcomeOf(await load(aScenePageQuery()))).toEqual({ value: aScenePage() });
    });
  });

  describe('as falhas do servidor', () => {
    it.each([networkFailureError(), unexpectedStatusError(500)])(
      'devolve a falha como veio (%s)',
      async (error) => {
        const { load } = setup(sceneFetcherFake(() => failure(error)));
        expect(outcomeOf(await load(aScenePageQuery()))).toEqual({ error });
      },
    );
  });

  describe('o gesto e o registro', () => {
    it('cria um ActionId por busca e o entrega ao servidor', async () => {
      const { fetcher, load } = setup();
      await load(aScenePageQuery());
      await load(aScenePageQuery());
      expect(fetcher.actionIds).toEqual(['action-1', 'action-2']);
    });

    it('registra um evento só por busca, scenes.loaded, quando a página chega', async () => {
      const { log, load } = setup(sceneFetcherFake(() => success(page)));
      await load(aScenePageQuery({ step: 2 }));
      expect(log.events).toEqual([
        {
          level: 'info',
          event: 'scenes.loaded',
          fields: { actionId: 'action-1', step: 2, count: 2, total: 2 },
        },
      ]);
    });

    it('registra scenes.load_failed, com o mesmo ActionId da busca, quando falha', async () => {
      const { fetcher, log, load } = setup(sceneFetcherFake(() => failure(networkFailureError())));
      await load(aScenePageQuery({ step: 3 }));
      expect(log.events).toEqual([
        {
          level: 'error',
          event: 'scenes.load_failed',
          fields: {
            actionId: fetcher.actionIds[0],
            step: 3,
            code: 'SFL-INT-NET-001',
            category: 'integration',
          },
        },
      ]);
    });

    it('registrar não altera o resultado devolvido', async () => {
      const { load } = setup(sceneFetcherFake(() => failure(networkFailureError())));
      expect(outcomeOf(await load(aScenePageQuery()))).toEqual({ error: networkFailureError() });
    });
  });

  describe('o cancelamento', () => {
    it('entrega ao servidor o mesmo sinal que recebeu, para a requisição poder parar', async () => {
      const signal = anActiveSignal();
      const { fetcher, loadScenes } = setup();
      await loadScenes(aScenePageQuery(), signal);
      expect(fetcher.signals).toEqual([signal]);
    });

    it('com o sinal abortado, registra só scenes.load_superseded, e não a página', async () => {
      const { log, loadScenes } = setup(sceneFetcherFake(() => success(page)));
      await loadScenes(aScenePageQuery({ step: 2 }), anAbortedSignal());
      expect(log.events).toEqual([
        {
          level: 'debug',
          event: 'scenes.load_superseded',
          fields: { actionId: 'action-1', step: 2 },
        },
      ]);
    });

    it('com o sinal abortado, a falha também não vira evento de erro', async () => {
      const { log, loadScenes } = setup(sceneFetcherFake(() => failure(networkFailureError())));
      await loadScenes(aScenePageQuery(), anAbortedSignal());
      expect(log.events.map(({ event }) => event)).toEqual(['scenes.load_superseded']);
    });

    it('com o sinal abortado, devolve o resultado como veio, para quem cancelou', async () => {
      const { loadScenes } = setup(sceneFetcherFake(() => success(page)));
      expect(outcomeOf(await loadScenes(aScenePageQuery(), anAbortedSignal()))).toEqual({
        value: page,
      });
    });

    it('sem cancelamento, o evento é o de sempre: scenes.loaded', async () => {
      const { log, load } = setup(sceneFetcherFake(() => success(page)));
      await load(aScenePageQuery());
      expect(log.events.map(({ event }) => event)).toEqual(['scenes.loaded']);
    });
  });
});
