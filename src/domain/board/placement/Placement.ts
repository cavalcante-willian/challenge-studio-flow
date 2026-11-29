import { type Position } from '@/domain/scene/position/Position';
import { type StepId } from '@/domain/step/StepId';

/** Onde uma cena solta fica: em que etapa e em que posição dela. */
export interface Placement {
  readonly step: StepId;
  readonly position: Position;
}
