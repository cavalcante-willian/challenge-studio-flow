import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type SceneCounter } from '@/domain/ports/SceneCounter';
import { chainResult } from '@/domain/result/chainResult';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { sceneTotalFrom } from '@/infrastructure/scene/sceneTotalFrom';
import { sceneTotalQueryToParams } from '@/infrastructure/scene/sceneTotalQueryToParams';

/**
 * O adaptador de `SceneCounter`: conta as cenas de uma produção com um `GET` em `/scenes` de uma
 * página de uma cena, e só o cabeçalho do total é lido. Uma contagem não tem recurso que possa
 * sumir, e por isso um 404 é um status inesperado. O sinal de quem pediu vai ao cliente, que o
 * combina com o prazo.
 */
export const httpSceneCounter = (http: HttpClient): SceneCounter => ({
  count: (productionId, actionId, signal) =>
    http
      .request({
        method: 'GET',
        path: '/scenes',
        query: sceneTotalQueryToParams(productionId),
        body: undefined,
        actionId,
        signal,
        onNotFound: () => unexpectedStatusError(404),
      })
      .then((result) => chainResult(result, sceneTotalFrom)),
});
