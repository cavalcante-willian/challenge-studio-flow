import { type StepId } from '@/domain/step/StepId';

/** O pedido de mover uma cena: de que etapa ela sai e para qual quer ir. */
export interface MoveRequest {
  readonly from: StepId;
  readonly to: StepId;
}
