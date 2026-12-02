import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { type Instant } from '@/domain/time/instant/Instant';

/**
 * A única forma de editar os campos de uma cena: devolve a cena com os campos de `changes` no lugar
 * dos antigos. Editar é atualizar: a cena devolvida leva `at` como `updatedAt`, e o `createdAt`, o
 * lugar e a identidade não mudam. A cena recebida nunca é alterada.
 */
export const editScene = (scene: Scene, changes: SceneChanges, at: Instant): Scene => ({
  ...scene,
  ...changes,
  updatedAt: recordedStamp(at),
});
