import { type CreateScene } from '@/application/scene/createScene/CreateScene';
import { type LoadLatestScenes } from '@/application/scene/loadScenes/LoadLatestScenes';
import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type UpdateScene } from '@/application/scene/updateScene/UpdateScene';

/**
 * Os casos de uso já montados, que a apresentação recebe prontos. Ela conhece só os tipos: quem os
 * constrói, com os adaptadores, é a composição.
 */
export interface UseCases {
  readonly loadScenes: LoadLatestScenes;
  readonly createScene: CreateScene;
  readonly moveScene: MoveScene;
  readonly updateScene: UpdateScene;
}
