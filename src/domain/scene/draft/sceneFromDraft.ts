import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Scene } from '@/domain/scene/Scene';
import { type NewScene } from '@/domain/scene/draft/NewScene';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { type Position } from '@/domain/scene/position/Position';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { type StepId } from '@/domain/step/StepId';
import { type Instant } from '@/domain/time/instant/Instant';

/**
 * A única forma de criar uma cena: dá ao rascunho a produção, a etapa, o `id` e a `position` que
 * vieram de fora e os dois carimbos. A etapa é a primeira do fluxo da produção, e quem cria a diz,
 * porque o rascunho não a conhece. Criar é a primeira atualização: `createdAt` e `updatedAt` são o
 * mesmo instante, `at`, e depois disso só o `updatedAt` muda.
 */
export const sceneFromDraft = (
  draft: NewScene,
  productionId: ProductionId,
  step: StepId,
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
  step,
  position,
  createdAt: recordedStamp(at),
  updatedAt: recordedStamp(at),
});
