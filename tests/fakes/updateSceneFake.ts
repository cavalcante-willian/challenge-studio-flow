import { type UpdateScene } from '@/application/scene/updateScene/UpdateScene';
import { type UpdateSceneCommand } from '@/application/scene/updateScene/UpdateSceneCommand';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Um `UpdateScene` em memória, só para teste. Guarda os comandos que recebeu, na ordem, e responde
 * com `reply`: por padrão, a cena com as mudanças aplicadas, como o servidor a confirmaria.
 */
export const updateSceneFake = (
  reply: (command: UpdateSceneCommand) => Promise<Result<Scene, SceneGatewayError>> = ({
    scene,
    changes,
  }) => Promise.resolve(success<Scene, SceneGatewayError>({ ...scene, ...changes })),
): UpdateScene & { readonly commands: readonly UpdateSceneCommand[] } => {
  const commands: UpdateSceneCommand[] = [];
  const update: UpdateScene = (command) => {
    commands.push(command);
    return reply(command);
  };
  return Object.assign(update, { commands });
};
