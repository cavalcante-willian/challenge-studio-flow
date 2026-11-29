import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';

/** Uma coluna do quadro: a etapa e as suas cenas, já na ordem dela (`position`, depois `id`). */
export interface Column {
  readonly step: StepId;
  readonly scenes: readonly Scene[];
}
