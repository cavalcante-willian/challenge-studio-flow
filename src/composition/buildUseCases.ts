import { type UseCases } from '@/application/UseCases';
import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { type Adapters } from '@/composition/Adapters';

/** Monta os casos de uso com os adaptadores: cada um recebe só as portas de que precisa. */
export const buildUseCases = ({ ids, log, saver }: Adapters): UseCases => ({
  moveScene: createMoveScene({ ids, log, saver }),
});
