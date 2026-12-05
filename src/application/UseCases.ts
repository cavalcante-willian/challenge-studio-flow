// editorconfig-checker-disable-next-line
import { type LoadLatestProductions } from '@/application/production/loadProductions/LoadLatestProductions';
import { type CreateScene } from '@/application/scene/createScene/CreateScene';
import { type LoadLatestSceneTotal } from '@/application/scene/loadSceneTotal/LoadLatestSceneTotal';
import { type LoadLatestScenes } from '@/application/scene/loadScenes/LoadLatestScenes';
import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type UpdateScene } from '@/application/scene/updateScene/UpdateScene';

/**
 * Os casos de uso já montados, que a apresentação recebe prontos. Ela conhece só os tipos: quem os
 * constrói, com os adaptadores, é a composição.
 */
export interface UseCases {
  readonly loadProductions: LoadLatestProductions;
  readonly loadScenes: LoadLatestScenes;
  readonly loadSceneTotal: LoadLatestSceneTotal;
  readonly createScene: CreateScene;
  readonly moveScene: MoveScene;
  readonly updateScene: UpdateScene;
}
