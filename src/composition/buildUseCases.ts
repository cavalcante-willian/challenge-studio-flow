import { type UseCases } from '@/application/UseCases';
import { latestOnly } from '@/application/async/latestOnly';
import { serialByKey } from '@/application/async/serialByKey';
import { serializedBySceneId } from '@/application/async/serializedBySceneId';
import { createLoadScenes } from '@/application/scene/loadScenes/createLoadScenes';
import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { createUpdateScene } from '@/application/scene/updateScene/createUpdateScene';
import { type Adapters } from '@/composition/Adapters';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Monta os casos de uso com os adaptadores: cada um recebe só as portas de que precisa.
 *
 * @remarks
 * As escritas de uma cena (mover e editar) passam pela **mesma** fila, uma instância criada aqui:
 * duas escritas da mesma cena rodam uma por vez. A leitura de uma coluna passa por `latestOnly`,
 * com a coluna como chave: se a mesma coluna é pedida de novo antes de a primeira resposta chegar,
 * só a mais nova vale, e colunas diferentes não se superam. A leitura não espera a fila das
 * escritas, e ainda não leva o sinal de cancelamento até o `fetch`: o resultado superado é
 * descartado, mas a requisição velha segue até o fim.
 */
export const buildUseCases = ({
  fetcher,
  ids,
  instants,
  log,
  placementSaver,
  sceneSaver,
}: Adapters): UseCases => {
  const serial = serialByKey();
  const loadScenes = createLoadScenes({ fetcher, ids, log });
  return {
    loadScenes: latestOnly(
      (_signal, query: ScenePageQuery) => loadScenes(query),
      (query) => String(query.step),
    ),
    moveScene: serializedBySceneId(
      serial,
      createMoveScene({ ids, instants, log, saver: placementSaver }),
    ),
    updateScene: serializedBySceneId(
      serial,
      createUpdateScene({ ids, instants, log, saver: sceneSaver }),
    ),
  };
};
