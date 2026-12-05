// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { buildUseCases } from '@/composition/buildUseCases';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { productionFetcherFake } from '@tests/fakes/productionFetcherFake';
import { sceneCounterFake } from '@tests/fakes/sceneCounterFake';
import { sceneCreatorFake } from '@tests/fakes/sceneCreatorFake';
import { sceneFetcherFake } from '@tests/fakes/sceneFetcherFake';
import { scenePlacementSaverFake } from '@tests/fakes/scenePlacementSaverFake';
import { sceneSaverFake } from '@tests/fakes/sceneSaverFake';
import { deferred } from '@tests/support/async/deferred';
import { flushMicrotasks } from '@tests/support/async/flushMicrotasks';
import { inOrder } from '@tests/support/async/inOrder';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aNewScene } from '@tests/support/factories/aNewScene';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';
import { aSteps } from '@tests/support/factories/aSteps';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';

const setup = () => {
  const fetcher = sceneFetcherFake();
  const counter = sceneCounterFake();
  const placementSaver = scenePlacementSaverFake();
  const sceneSaver = sceneSaverFake();
  const sceneCreator = sceneCreatorFake();
  const productionFetcher = productionFetcherFake();
  const log = logRecorderFake();
  return {
    fetcher,
    counter,
    placementSaver,
    sceneSaver,
    sceneCreator,
    productionFetcher,
    log,
    useCases: buildUseCases({
      counter,
      fetcher,
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log,
      placementSaver,
      productionFetcher,
      sceneSaver,
      sceneCreator,
    }),
  };
};

describe('composition · buildUseCases', () => {
  it('monta o `loadProductions` com as portas dos adaptadores', async () => {
    const { productionFetcher, log, useCases } = setup();
    const result = await useCases.loadProductions();
    expect({
      loaded: result.kind === 'completed' && 'value' in outcomeOf(result.value),
      requests: productionFetcher.actionIds.length,
      events: log.events.map(({ event }) => event),
    }).toEqual({ loaded: true, requests: 1, events: ['productions.loaded'] });
  });

  it('faz a última busca de produções vencer, e não a resposta que chega por último', async () => {
    const old = deferred<void>();
    const fresh = deferred<void>();
    const next = inOrder(old, fresh);
    const inner = productionFetcherFake();
    const log = logRecorderFake();
    const signals: AbortSignal[] = [];
    const { loadProductions } = buildUseCases({
      counter: sceneCounterFake(),
      fetcher: sceneFetcherFake(),
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log,
      placementSaver: scenePlacementSaverFake(),
      productionFetcher: {
        fetchAll: (actionId, signal) => {
          signals.push(signal);
          return next().then(() => inner.fetchAll(actionId, signal));
        },
      },
      sceneCreator: sceneCreatorFake(),
      sceneSaver: sceneSaverFake(),
    });
    const first = loadProductions();
    const second = loadProductions();
    fresh.resolve();
    old.resolve();
    expect([(await first).kind, (await second).kind]).toEqual(['superseded', 'completed']);
    expect(signals.map(({ aborted }) => aborted)).toEqual([true, false]);
    expect(log.events.map(({ event }) => event)).toEqual([
      'productions.loaded',
      'productions.load_superseded',
    ]);
  });

  it('monta o `moveScene` com as portas dos adaptadores', async () => {
    const { placementSaver, sceneSaver, log, useCases } = setup();
    const scene = aScene({ step: 2 });
    const result = await useCases.moveScene({
      scene,
      steps: aSteps(),
      target: columnDropTarget(aColumnOf(3, [])),
    });
    expect({
      moved: 'value' in outcomeOf(result),
      saved: placementSaver.saved.length,
      edits: sceneSaver.saved.length,
      events: log.events.map(({ event }) => event),
    }).toEqual({ moved: true, saved: 1, edits: 0, events: ['scene.moved'] });
  });

  it('monta o `updateScene` com as portas dos adaptadores, e só ele usa a de edição', async () => {
    const { placementSaver, sceneSaver, log, useCases } = setup();
    const result = await useCases.updateScene({ scene: aScene(), changes: aSceneChanges() });
    expect({
      updated: 'value' in outcomeOf(result),
      edits: sceneSaver.saved.length,
      placements: placementSaver.saved.length,
      events: log.events.map(({ event }) => event),
    }).toEqual({ updated: true, edits: 1, placements: 0, events: ['scene.updated'] });
  });

  it('monta o `createScene` com a porta de criação, e só ela grava a cena nova', async () => {
    const { placementSaver, sceneSaver, sceneCreator, log, useCases } = setup();
    const result = await useCases.createScene({
      draft: aNewScene(),
      productionId: aProductionId('1'),
      column: aColumnOf(1, []),
    });
    expect({
      created: 'value' in outcomeOf(result),
      creations: sceneCreator.saved.length,
      others: placementSaver.saved.length + sceneSaver.saved.length,
      events: log.events.map(({ event }) => event),
    }).toEqual({ created: true, creations: 1, others: 0, events: ['scene.created'] });
  });

  it('não põe a criação na fila de uma cena: ela não espera o movimento de outra', async () => {
    const gate = deferred<void>();
    const inner = scenePlacementSaverFake();
    const sceneCreator = sceneCreatorFake();
    const { moveScene, createScene } = buildUseCases({
      counter: sceneCounterFake(),
      fetcher: sceneFetcherFake(),
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log: logRecorderFake(),
      placementSaver: {
        savePlacement: (scene, actionId) =>
          gate.promise.then(() => inner.savePlacement(scene, actionId)),
      },
      productionFetcher: productionFetcherFake(),
      sceneCreator,
      sceneSaver: sceneSaverFake(),
    });
    const moving = moveScene({
      scene: aScene({ id: aSceneId('7'), step: 2 }),
      steps: aSteps(),
      target: columnDropTarget(aColumnOf(3, [])),
    });
    await createScene({
      draft: aNewScene(),
      productionId: aProductionId('1'),
      column: aColumnOf(1, []),
    });
    expect(sceneCreator.saved).toHaveLength(1);
    gate.resolve();
    await moving;
  });

  it('faz a edição esperar o movimento da mesma cena, e não o de outra', async () => {
    const gate = deferred<void>();
    const inner = scenePlacementSaverFake();
    const sceneSaver = sceneSaverFake();
    const { moveScene, updateScene } = buildUseCases({
      counter: sceneCounterFake(),
      fetcher: sceneFetcherFake(),
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log: logRecorderFake(),
      placementSaver: {
        savePlacement: (scene, actionId) =>
          gate.promise.then(() => inner.savePlacement(scene, actionId)),
      },
      productionFetcher: productionFetcherFake(),
      sceneCreator: sceneCreatorFake(),
      sceneSaver,
    });
    const moving = moveScene({
      scene: aScene({ id: aSceneId('7'), step: 2 }),
      steps: aSteps(),
      target: columnDropTarget(aColumnOf(3, [])),
    });
    const editingSame = updateScene({
      scene: aScene({ id: aSceneId('7') }),
      changes: aSceneChanges(),
    });
    const editingOther = updateScene({
      scene: aScene({ id: aSceneId('8') }),
      changes: aSceneChanges(),
    });
    await editingOther;
    await flushMicrotasks();
    expect(sceneSaver.saved.map(({ edited }) => edited.id)).toEqual(['8']);
    gate.resolve();
    await Promise.all([moving, editingSame]);
    expect(sceneSaver.saved.map(({ edited }) => edited.id)).toEqual(['8', '7']);
  });

  it('monta o `loadScenes` com as portas dos adaptadores', async () => {
    const { fetcher, log, useCases } = setup();
    const result = await useCases.loadScenes(aScenePageQuery({ step: 4 }));
    expect({
      loaded: result.kind === 'completed' && 'value' in outcomeOf(result.value),
      queries: fetcher.queries.map(({ step }) => step),
      events: log.events.map(({ event }) => event),
    }).toEqual({ loaded: true, queries: [4], events: ['scenes.loaded'] });
  });

  it('faz o último pedido da coluna vencer, e não a resposta que chega por último', async () => {
    const old = deferred<void>();
    const fresh = deferred<void>();
    const next = inOrder(old, fresh);
    const inner = sceneFetcherFake();
    const log = logRecorderFake();
    const signals: AbortSignal[] = [];
    const { loadScenes } = buildUseCases({
      fetcher: {
        fetchPage: (query, actionId, signal) => {
          signals.push(signal);
          return next().then(() => inner.fetchPage(query, actionId, signal));
        },
      },
      counter: sceneCounterFake(),
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log,
      placementSaver: scenePlacementSaverFake(),
      sceneSaver: sceneSaverFake(),
      productionFetcher: productionFetcherFake(),
      sceneCreator: sceneCreatorFake(),
    });
    const first = loadScenes(aScenePageQuery({ step: 2 }));
    const second = loadScenes(aScenePageQuery({ step: 2 }));
    fresh.resolve();
    old.resolve();
    expect([(await first).kind, (await second).kind]).toEqual(['superseded', 'completed']);
    expect(signals.map(({ aborted }) => aborted)).toEqual([true, false]);
    expect(log.events.map(({ event }) => event)).toEqual([
      'scenes.loaded',
      'scenes.load_superseded',
    ]);
  });

  it('não faz uma coluna superar a leitura de outra', async () => {
    const gate = deferred<void>();
    const { loadScenes } = buildUseCases({
      fetcher: {
        fetchPage: (query, actionId, signal) =>
          gate.promise.then(() => sceneFetcherFake().fetchPage(query, actionId, signal)),
      },
      counter: sceneCounterFake(),
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log: logRecorderFake(),
      placementSaver: scenePlacementSaverFake(),
      sceneSaver: sceneSaverFake(),
      productionFetcher: productionFetcherFake(),
      sceneCreator: sceneCreatorFake(),
    });
    const first = loadScenes(aScenePageQuery({ step: 2 }));
    const second = loadScenes(aScenePageQuery({ step: 3 }));
    gate.resolve();
    expect([(await first).kind, (await second).kind]).toEqual(['completed', 'completed']);
  });

  it('monta o `loadSceneTotal` com a porta de leitura e registra o total', async () => {
    const { log, counter, useCases } = setup();
    const outcome = await useCases.loadSceneTotal(aProductionId('3'));
    expect({
      completed: outcome.kind,
      asked: counter.productions,
      events: log.events.map(({ event }) => event),
    }).toEqual({
      completed: 'completed',
      asked: ['3'],
      events: ['scenes.total_loaded'],
    });
  });

  it('faz o último pedido de total da mesma produção vencer', async () => {
    const old = deferred<void>();
    const fresh = deferred<void>();
    const next = inOrder(old, fresh);
    const inner = sceneCounterFake();
    const { loadSceneTotal } = buildUseCases({
      fetcher: sceneFetcherFake(),
      counter: {
        count: (productionId, actionId, signal) =>
          next().then(() => inner.count(productionId, actionId, signal)),
      },
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log: logRecorderFake(),
      placementSaver: scenePlacementSaverFake(),
      sceneSaver: sceneSaverFake(),
      productionFetcher: productionFetcherFake(),
      sceneCreator: sceneCreatorFake(),
    });
    const first = loadSceneTotal(aProductionId('1'));
    const second = loadSceneTotal(aProductionId('1'));
    fresh.resolve();
    old.resolve();
    expect([(await first).kind, (await second).kind]).toEqual(['superseded', 'completed']);
  });

  it('não faz uma produção superar a contagem de outra', async () => {
    const gate = deferred<void>();
    const inner = sceneCounterFake();
    const { loadSceneTotal } = buildUseCases({
      fetcher: sceneFetcherFake(),
      counter: {
        count: (productionId, actionId, signal) =>
          gate.promise.then(() => inner.count(productionId, actionId, signal)),
      },
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log: logRecorderFake(),
      placementSaver: scenePlacementSaverFake(),
      sceneSaver: sceneSaverFake(),
      productionFetcher: productionFetcherFake(),
      sceneCreator: sceneCreatorFake(),
    });
    const first = loadSceneTotal(aProductionId('1'));
    const second = loadSceneTotal(aProductionId('2'));
    gate.resolve();
    expect([(await first).kind, (await second).kind]).toEqual(['completed', 'completed']);
  });
});
