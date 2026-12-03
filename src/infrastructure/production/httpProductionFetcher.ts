import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type ProductionFetcher } from '@/domain/ports/ProductionFetcher';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { integrationFailureOf } from '@/infrastructure/http/contract/integrationFailureOf';
import { productionsFromJson } from '@/infrastructure/production/productionsFromJson';

/**
 * O adaptador de `ProductionFetcher`: busca as produções com um `GET` em `/productions`. Uma
 * listagem não tem recurso que possa sumir, e por isso um 404 é um status inesperado. O sinal de
 * quem pediu vai ao cliente, que o combina com o prazo. A resposta só vira lista de `Production`
 * depois de validada.
 */
export const httpProductionFetcher = (http: HttpClient): ProductionFetcher => ({
  fetchAll: (actionId, signal) =>
    http
      .request({
        method: 'GET',
        path: '/productions',
        query: {},
        body: undefined,
        actionId,
        signal,
        onNotFound: () => unexpectedStatusError(404),
      })
      .then((result) =>
        chainResult(mapError(result, integrationFailureOf), ({ body }) =>
          productionsFromJson(body),
        ),
      ),
});
