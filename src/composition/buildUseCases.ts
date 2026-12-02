import { type UseCases } from '@/application/UseCases';
import { createLoadScenes } from '@/application/scene/loadScenes/createLoadScenes';
import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { createUpdateScene } from '@/application/scene/updateScene/createUpdateScene';
import { type Adapters } from '@/composition/Adapters';

/** Monta os casos de uso com os adaptadores: cada um recebe só as portas de que precisa. */
export const buildUseCases = ({
  fetcher,
  ids,
  instants,
  log,
  placementSaver,
  sceneSaver,
}: Adapters): UseCases => ({
  loadScenes: createLoadScenes({ fetcher, ids, log }),
  moveScene: createMoveScene({ ids, instants, log, saver: placementSaver }),
  updateScene: createUpdateScene({ ids, instants, log, saver: sceneSaver }),
});
