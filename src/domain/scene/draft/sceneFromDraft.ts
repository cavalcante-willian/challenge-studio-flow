import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Scene } from '@/domain/scene/Scene';
import { type NewScene } from '@/domain/scene/draft/NewScene';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { type Position } from '@/domain/scene/position/Position';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { FIRST_STEP } from '@/domain/step/FIRST_STEP';
import { type Instant } from '@/domain/time/instant/Instant';

/**
 * A única forma de criar uma cena: dá ao rascunho a produção, o `id` e a `position` que vieram de
 * fora, a primeira etapa e os dois carimbos. Criar é a primeira atualização: `createdAt` e
 * `updatedAt` são o mesmo instante, `at`, e depois disso só o `updatedAt` muda.
 */
export const sceneFromDraft = (
  draft: NewScene,
  productionId: ProductionId,
  id: SceneId,
  position: Position,
  at: Instant,
): Scene => ({
  id,
  productionId,
  title: draft.title,
  description: draft.description,
  episode: draft.episode,
  recordLocation: draft.recordLocation,
  step: FIRST_STEP,
  position,
  createdAt: recordedStamp(at),
  updatedAt: recordedStamp(at),
});
