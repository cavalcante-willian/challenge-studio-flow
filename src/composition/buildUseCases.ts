import { type UseCases } from '@/application/UseCases';
import { serialByKey } from '@/application/async/serialByKey';
import { serializedBySceneId } from '@/application/async/serializedBySceneId';
import { createLoadScenes } from '@/application/scene/loadScenes/createLoadScenes';
import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { createUpdateScene } from '@/application/scene/updateScene/createUpdateScene';
import { type Adapters } from '@/composition/Adapters';

/**
 * Monta os casos de uso com os adaptadores: cada um recebe só as portas de que precisa. As escritas
 * de uma cena (mover e editar) passam pela **mesma** fila, uma instância criada aqui: duas escritas
 * da mesma cena rodam uma por vez, e a leitura de uma coluna não espera ninguém.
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
  return {
    loadScenes: createLoadScenes({ fetcher, ids, log }),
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
