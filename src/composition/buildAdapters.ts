import { type Adapters } from '@/composition/Adapters';
import { HTTP_TIMEOUT_MS } from '@/composition/HTTP_TIMEOUT_MS';
import { buildLogSinks } from '@/composition/buildLogSinks';
import { type Environment } from '@/composition/environment/Environment';
import { type Fetcher } from '@/infrastructure/http/contract/Fetcher';
import { createHttpClient } from '@/infrastructure/http/pipeline/createHttpClient';
import { randomIdSource } from '@/infrastructure/id/randomIdSource';
import { sinkLogRecorder } from '@/infrastructure/log/recorder/sinkLogRecorder';
import { httpProductionFetcher } from '@/infrastructure/production/httpProductionFetcher';
import { httpSceneCounter } from '@/infrastructure/scene/httpSceneCounter';
import { httpSceneCreator } from '@/infrastructure/scene/httpSceneCreator';
import { httpSceneFetcher } from '@/infrastructure/scene/httpSceneFetcher';
import { httpScenePlacementSaver } from '@/infrastructure/scene/httpScenePlacementSaver';
import { httpSceneSaver } from '@/infrastructure/scene/httpSceneSaver';
import { systemInstantSource } from '@/infrastructure/time/systemInstantSource';

/**
 * Constrói os adaptadores do ambiente. O `sessionId` é gerado aqui, uma vez, e acompanha toda
 * linha de log da carga da página. O `fetcher` chega por parâmetro para o teste trocar a rede.
 */
export const buildAdapters = (environment: Environment, fetcher: Fetcher): Adapters => {
  const log = sinkLogRecorder({
    instants: systemInstantSource,
    sessionId: randomIdSource.next(),
    sinks: buildLogSinks(environment.name),
  });
  const http = createHttpClient({
    baseUrl: environment.apiUrl,
    timeoutMs: HTTP_TIMEOUT_MS,
    fetcher,
    log,
  });
  return {
    ids: randomIdSource,
    instants: systemInstantSource,
    log,
    fetcher: httpSceneFetcher(http),
    counter: httpSceneCounter(http),
    placementSaver: httpScenePlacementSaver(http),
    sceneSaver: httpSceneSaver(http),
    sceneCreator: httpSceneCreator(http),
    productionFetcher: httpProductionFetcher(http),
  };
};
