import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { type ScenePlacementSaver } from '@/domain/ports/ScenePlacementSaver';
import { chainResult } from '@/domain/result/chainResult';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { sceneFromJson } from '@/infrastructure/scene/sceneFromJson';
import { scenePlacementToJson } from '@/infrastructure/scene/scenePlacementToJson';

/**
 * O adaptador de `ScenePlacementSaver`: grava a etapa e a posição com um `PATCH` em
 * `/scenes/{id}`, que mescla o corpo (`PUT` substituiria o registro inteiro e apagaria o que o
 * corpo não traz). Um 404 é `SceneNotFound`, e a resposta só vira `Scene` depois de validada.
 */
export const httpScenePlacementSaver = (http: HttpClient): ScenePlacementSaver => ({
  savePlacement: (scene, actionId) =>
    http
      .request({
        method: 'PATCH',
        path: `/scenes/${encodeURIComponent(scene.id)}`,
        query: {},
        body: scenePlacementToJson(scene),
        actionId,
        onNotFound: () => sceneNotFoundError(scene.id),
      })
      .then((result) => chainResult(result, ({ body }) => sceneFromJson(body))),
});
