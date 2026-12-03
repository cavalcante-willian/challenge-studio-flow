import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type SceneFetcher } from '@/domain/ports/SceneFetcher';
import { chainResult } from '@/domain/result/chainResult';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { scenePageFrom } from '@/infrastructure/scene/scenePageFrom';
import { scenePageQueryToParams } from '@/infrastructure/scene/scenePageQueryToParams';

/**
 * O adaptador de `SceneFetcher`: busca uma página com um `GET` em `/scenes`, e a paginação é do
 * servidor, nunca da memória. Uma listagem não tem recurso que possa sumir, e por isso um 404 é um
 * status inesperado, e não uma cena que não existe mais. O sinal de quem pediu vai ao cliente, que
 * o combina com o prazo. A resposta só vira `ScenePage` depois de validada, junto do total do
 * cabeçalho.
 */
export const httpSceneFetcher = (http: HttpClient): SceneFetcher => ({
  fetchPage: (query, actionId, signal) =>
    http
      .request({
        method: 'GET',
        path: '/scenes',
        query: scenePageQueryToParams(query),
        body: undefined,
        actionId,
        signal,
        onNotFound: () => unexpectedStatusError(404),
      })
      .then((result) => chainResult(result, scenePageFrom)),
});
