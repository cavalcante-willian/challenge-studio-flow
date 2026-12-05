import { type Scene } from '@/domain/scene/Scene';
import { type SceneCreatePayload } from '@/infrastructure/scene/SceneCreatePayload';

/**
 * A borda de saída da criação: monta, sempre na mesma ordem, o corpo do `POST` com a cena inteira.
 * O episódio vai como texto, que é como o contrato o guarda, e os carimbos como texto ISO-8601.
 */
export const sceneCreateToJson = (scene: Scene): SceneCreatePayload => ({
  id: scene.id,
  productionId: scene.productionId,
  title: scene.title,
  description: scene.description,
  episode: String(scene.episode),
  recordLocation: scene.recordLocation,
  step: scene.step,
  position: scene.position,
  createdAt: scene.createdAt.asText(),
  updatedAt: scene.updatedAt.asText(),
});
