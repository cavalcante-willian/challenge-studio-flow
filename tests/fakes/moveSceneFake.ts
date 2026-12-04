import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type MoveSceneCommand } from '@/application/scene/moveScene/MoveSceneCommand';
import { type MoveSceneError } from '@/application/scene/moveScene/MoveSceneError';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Um `MoveScene` em memória, só para teste. Guarda os comandos que recebeu, na ordem, e responde
 * com `reply`: por padrão, a própria cena do comando, como se o servidor a confirmasse sem mudar
 * nada.
 */
export const moveSceneFake = (
  reply: (command: MoveSceneCommand) => Promise<Result<Scene, MoveSceneError>> = ({ scene }) =>
    Promise.resolve(success<Scene, MoveSceneError>(scene)),
): MoveScene & { readonly commands: readonly MoveSceneCommand[] } => {
  const commands: MoveSceneCommand[] = [];
  const move: MoveScene = (command) => {
    commands.push(command);
    return reply(command);
  };
  return Object.assign(move, { commands });
};
