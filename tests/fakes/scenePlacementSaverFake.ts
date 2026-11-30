import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ScenePlacementSaver } from '@/domain/ports/ScenePlacementSaver';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Uma implementação de `ScenePlacementSaver` em memória, só para teste. Guarda as cenas que
 * recebeu, na ordem, e responde com `reply`: por padrão, confirma a cena como chegou.
 */
export const scenePlacementSaverFake = (
  reply: (scene: Scene) => Result<Scene, SceneGatewayError> = (scene) =>
    success<Scene, SceneGatewayError>(scene),
): ScenePlacementSaver & { readonly saved: readonly Scene[] } => {
  const saved: Scene[] = [];
  return {
    saved,
    savePlacement: (scene) => {
      saved.push(scene);
      return Promise.resolve(reply(scene));
    },
  };
};
