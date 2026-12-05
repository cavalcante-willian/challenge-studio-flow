import { type Step } from '@/domain/step/Step';
import { type StepId } from '@/domain/step/StepId';

/**
 * O pedido de mover uma cena: as etapas da produção dela, na ordem do fluxo, de que etapa a cena
 * sai e para qual quer ir. A regra precisa das etapas porque a seguinte de cada uma é a da lista.
 */
export interface MoveRequest {
  readonly steps: readonly Step[];
  readonly from: StepId;
  readonly to: StepId;
}
