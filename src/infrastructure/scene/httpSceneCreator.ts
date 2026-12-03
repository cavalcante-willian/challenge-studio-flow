import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type SceneCreator } from '@/domain/ports/SceneCreator';
import { chainResult } from '@/domain/result/chainResult';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { sceneCreateToJson } from '@/infrastructure/scene/sceneCreateToJson';
import { sceneFromJson } from '@/infrastructure/scene/sceneFromJson';

/**
 * O adaptador de `SceneCreator`: grava a cena nova com um `POST` em `/scenes`, com o corpo inteiro
 * e o `id` que o cliente gerou. Criar não tem recurso que possa sumir, e por isso um 404 é um
 * status inesperado, e não uma cena que não existe. Um `id` repetido o servidor recusa com um
 * status de erro, que é `UnexpectedStatus`. A resposta só vira `Scene` depois de validada.
 */
export const httpSceneCreator = (http: HttpClient): SceneCreator => ({
  saveNew: (scene, actionId) =>
    http
      .request({
        method: 'POST',
        path: '/scenes',
        query: {},
        body: sceneCreateToJson(scene),
        actionId,
        onNotFound: () => unexpectedStatusError(404),
      })
      .then((result) => chainResult(result, ({ body }) => sceneFromJson(body))),
});
