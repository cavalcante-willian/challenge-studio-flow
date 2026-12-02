import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { type SceneSaver } from '@/domain/ports/SceneSaver';
import { chainResult } from '@/domain/result/chainResult';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { sceneEditToJson } from '@/infrastructure/scene/sceneEditToJson';
import { sceneFromJson } from '@/infrastructure/scene/sceneFromJson';

/**
 * O adaptador de `SceneSaver`: grava a edição com um `PATCH` em `/scenes/{id}`, que mescla o corpo
 * (`PUT` substituiria o registro inteiro e apagaria a etapa e a posição, que o corpo não traz). O
 * corpo leva só os campos da edição e o carimbo da atualização. Um 404 é `SceneNotFound`, e a
 * resposta só vira `Scene` depois de validada.
 */
export const httpSceneSaver = (http: HttpClient): SceneSaver => ({
  saveEdit: (edited, changes, actionId) =>
    http
      .request({
        method: 'PATCH',
        path: `/scenes/${encodeURIComponent(edited.id)}`,
        query: {},
        body: sceneEditToJson(changes, edited),
        actionId,
        onNotFound: () => sceneNotFoundError(edited.id),
      })
      .then((result) => chainResult(result, ({ body }) => sceneFromJson(body))),
});
