import { type ActionId } from '@/domain/action/ActionId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type SceneSaver } from '@/domain/ports/SceneSaver';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/** Uma gravação que o `sceneSaverFake` recebeu: a cena editada e o que a edição muda. */
export interface SavedEdit {
  readonly edited: Scene;
  readonly changes: SceneChanges;
}

/**
 * Uma implementação de `SceneSaver` em memória, só para teste. Guarda as edições que recebeu e os
 * `ActionId` que vieram com elas, na ordem, e responde com `reply`: por padrão, confirma a cena
 * como chegou.
 */
export const sceneSaverFake = (
  reply: (edited: Scene) => Result<Scene, SceneGatewayError> = (edited) =>
    success<Scene, SceneGatewayError>(edited),
): SceneSaver & {
  readonly saved: readonly SavedEdit[];
  readonly actionIds: readonly ActionId[];
} => {
  const saved: SavedEdit[] = [];
  const actionIds: ActionId[] = [];
  return {
    saved,
    actionIds,
    saveEdit: (edited, changes, actionId) => {
      saved.push({ edited, changes });
      actionIds.push(actionId);
      return Promise.resolve(reply(edited));
    },
  };
};
