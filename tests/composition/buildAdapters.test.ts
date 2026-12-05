// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { buildAdapters } from '@/composition/buildAdapters';
import { type Environment } from '@/composition/environment/Environment';

import { fetcherFake } from '@tests/fakes/fetcherFake';
import { anActiveSignal } from '@tests/support/async/anActiveSignal';
import { aPosition } from '@tests/support/factories/aPosition';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aProductionJson } from '@tests/support/factories/aProductionJson';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';
import { anActionId } from '@tests/support/factories/anActionId';
import { jsonResponse, jsonResponseWithHeaders } from '@tests/support/http/responses';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const environment = (name: Environment['name']): Environment => ({
  name,
  apiUrl: 'http://api.test/v1',
});

const confirmed = aSceneJson({
  title: 'Cena',
  description: '',
  recordLocation: '',
});
const scene = aScene({ id: aSceneId('7'), step: 3, position: aPosition(2048) });
const QUERY = 'productionId=1&step=2&_sort=position%2Cid&_order=asc%2Casc&_page=1&_limit=20';

describe('composition · buildAdapters', () => {
  it('grava a cena na base da API do ambiente, com o prazo e sem credenciais', async () => {
    const fetcher = fetcherFake(() => Promise.resolve(jsonResponse(confirmed)));
    const { placementSaver } = buildAdapters(environment('test'), fetcher);
    const result = await placementSaver.savePlacement(scene, anActionId('g-1'));
    const outcome = outcomeOf(result);
    expect({
      saved: 'value' in outcome && plainScene(outcome.value),
      calls: fetcher.calls.map(({ url }) => url),
    }).toEqual({
      saved: plainScene(scene),
      calls: ['http://api.test/v1/scenes/7'],
    });
  });

  it('grava a edição na base da API do ambiente, só com os campos editados', async () => {
    const fetcher = fetcherFake(() => Promise.resolve(jsonResponse(confirmed)));
    const { sceneSaver } = buildAdapters(environment('test'), fetcher);
    const result = await sceneSaver.saveEdit(scene, aSceneChanges(), anActionId('g-2'));
    expect({
      saved: 'value' in outcomeOf(result),
      calls: fetcher.calls.map(({ url, init }) => [url, init.method]),
    }).toEqual({ saved: true, calls: [['http://api.test/v1/scenes/7', 'PATCH']] });
  });

  it('grava a cena nova na base da API do ambiente, com um `POST` em /scenes', async () => {
    const fetcher = fetcherFake(() => Promise.resolve(jsonResponse(confirmed)));
    const { sceneCreator } = buildAdapters(environment('test'), fetcher);
    const result = await sceneCreator.saveNew(scene, anActionId('g-3'));
    expect({
      saved: 'value' in outcomeOf(result),
      calls: fetcher.calls.map(({ url, init }) => [url, init.method]),
    }).toEqual({ saved: true, calls: [['http://api.test/v1/scenes', 'POST']] });
  });

  it('busca as produções na base da API do ambiente, com um `GET` em /productions', async () => {
    const fetcher = fetcherFake(() => Promise.resolve(jsonResponse([aProductionJson()])));
    const { productionFetcher } = buildAdapters(environment('test'), fetcher);
    const result = await productionFetcher.fetchAll(anActionId('g-4'), anActiveSignal());
    expect({
      count: result.resolve(
        (productions) => productions.length,
        () => -1,
      ),
      calls: fetcher.calls.map(({ url, init }) => [url, init.method]),
    }).toEqual({ count: 1, calls: [['http://api.test/v1/productions', 'GET']] });
  });

  it('busca uma página de cenas na base da API, com o total do cabeçalho', async () => {
    const fetcher = fetcherFake(() =>
      Promise.resolve(jsonResponseWithHeaders([confirmed], { 'X-Total-Count': '9' })),
    );
    const adapters = buildAdapters(environment('test'), fetcher);
    const result = await adapters.fetcher.fetchPage(
      aScenePageQuery(),
      anActionId(),
      anActiveSignal(),
    );
    expect({
      page: result.resolve(
        ({ scenes, total }) => [scenes.length, total],
        () => [],
      ),
      urls: fetcher.calls.map(({ url }) => url),
    }).toEqual({
      page: [1, 9],
      urls: [`http://api.test/v1/scenes?${QUERY}`],
    });
  });

  it('conta as cenas de uma produção na base da API, com o total do cabeçalho', async () => {
    const fetcher = fetcherFake(() =>
      Promise.resolve(jsonResponseWithHeaders([], { 'X-Total-Count': '12' })),
    );
    const adapters = buildAdapters(environment('test'), fetcher);
    const result = await adapters.counter.count(aProductionId('1'), anActionId(), anActiveSignal());
    expect({
      total: result.resolve(
        (total) => total,
        () => -1,
      ),
      urls: fetcher.calls.map(({ url }) => url),
    }).toEqual({
      total: 12,
      urls: ['http://api.test/v1/scenes?productionId=1&_page=1&_limit=1'],
    });
  });

  it('entrega identificadores que não se repetem', () => {
    const { ids } = buildAdapters(
      environment('test'),
      fetcherFake(() => Promise.reject(new Error())),
    );
    expect(ids.next()).not.toBe(ids.next());
  });

  it('põe o mesmo `sessionId` em toda linha de log da carga', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const { log } = buildAdapters(
      environment('development'),
      fetcherFake(() => Promise.reject(new Error())),
    );
    log.record('info', 'a.b', []);
    log.record('info', 'c.d', []);
    const sessions = info.mock.calls.map(([line]) => /sessionId=(\S+)$/.exec(String(line))?.[1]);
    expect(new Set(sessions).size).toBe(1);
    expect(sessions[0]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('carimba a linha com o relógio do sistema', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T15:25:46.276Z'));
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const { log } = buildAdapters(
      environment('development'),
      fetcherFake(() => Promise.reject(new Error())),
    );
    log.record('info', 'a.b', []);
    vi.useRealTimers();
    expect(String(info.mock.calls[0]?.[0])).toMatch(/^2026-11-27T15:25:46\.276Z INFO/);
  });
});
