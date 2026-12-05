import { type CreateSceneCommand } from '@/application/scene/createScene/CreateSceneCommand';
import { type CreateSceneError } from '@/application/scene/createScene/CreateSceneError';
import { type MoveSceneCommand } from '@/application/scene/moveScene/MoveSceneCommand';
import { type MoveSceneError } from '@/application/scene/moveScene/MoveSceneError';
import { type UpdateSceneCommand } from '@/application/scene/updateScene/UpdateSceneCommand';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';
import { type SaveDeps } from '@/presentation/scene/save/SaveDeps';

import { createSceneFake } from '@tests/fakes/createSceneFake';
import { moveSceneFake } from '@tests/fakes/moveSceneFake';
import { updateSceneFake } from '@tests/fakes/updateSceneFake';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSteps } from '@tests/support/factories/aSteps';

/** As respostas que um teste quer dar aos casos de uso; o que faltar responde com o padrão. */
export interface SaveReplies {
  readonly create?: (command: CreateSceneCommand) => Promise<Result<Scene, CreateSceneError>>;
  readonly update?: (command: UpdateSceneCommand) => Promise<Result<Scene, SceneGatewayError>>;
  readonly move?: (command: MoveSceneCommand) => Promise<Result<Scene, MoveSceneError>>;
}

/**
 * Os casos de uso falsos de um envio do formulário da cena, os mesmos que o teste inspeciona e que
 * `deps` entrega ao código, e a lista das cenas que o código contou ao quadro, na ordem.
 */
export const aSaveDeps = (replies: SaveReplies = {}) => {
  const createScene = createSceneFake(replies.create);
  const updateScene = updateSceneFake(replies.update);
  const moveScene = moveSceneFake(replies.move);
  const saved: Scene[] = [];
  const deps: SaveDeps = {
    createScene,
    updateScene,
    moveScene,
    saved: (scene) => saved.push(scene),
    productionId: aProductionId('1'),
    steps: aSteps(),
  };
  return { createScene, updateScene, moveScene, saved, deps };
};
