import { type CreateScene } from '@/application/scene/createScene/CreateScene';
import { type CreateSceneCommand } from '@/application/scene/createScene/CreateSceneCommand';
import { type CreateSceneError } from '@/application/scene/createScene/CreateSceneError';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

/**
 * Um `CreateScene` em memória, só para teste. Guarda os comandos que recebeu, na ordem, e responde
 * com `reply`: por padrão, a cena com os campos do rascunho, na primeira etapa, depois das que a
 * coluna já tinha, como o servidor a confirmaria.
 */
export const createSceneFake = (
  reply: (command: CreateSceneCommand) => Promise<Result<Scene, CreateSceneError>> = ({
    draft,
    column,
  }) =>
    Promise.resolve(
      success<Scene, CreateSceneError>(
        aScene({
          ...draft,
          id: aSceneId('created'),
          step: column.step,
          position: aPosition((column.scenes.length + 1) * 1024),
        }),
      ),
    ),
): CreateScene & { readonly commands: readonly CreateSceneCommand[] } => {
  const commands: CreateSceneCommand[] = [];
  const create: CreateScene = (command) => {
    commands.push(command);
    return reply(command);
  };
  return Object.assign(create, { commands });
};
