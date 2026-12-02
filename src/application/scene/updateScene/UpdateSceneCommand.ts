import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/**
 * O pedido de edição: a cena como a tela a tem e o que a pessoa mudou nela. Os campos de `changes`
 * já são valores do domínio, lidos e validados antes de chegar aqui. Não há carimbo nem lugar: o
 * `updatedAt` é do sistema, e a etapa e a posição mudam por `moveScene`.
 */
export interface UpdateSceneCommand {
  readonly scene: Scene;
  readonly changes: SceneChanges;
}
