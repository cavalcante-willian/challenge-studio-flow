import { type Step } from '@/domain/step/Step';
import { type StepId } from '@/domain/step/StepId';
import { nextStepsOf } from '@/domain/step/nextStepsOf';

/**
 * A regra do fluxo, só da etapa para a seguinte: dá para ir de `from` para `to` se `to` é a
 * etapa seguinte a `from` na lista de etapas da produção. Ficar na mesma etapa não é "ir", e é
 * decidido por quem pergunta.
 *
 * @param steps - as etapas da produção, na ordem do fluxo
 * @param from - a etapa de origem
 * @param to - a etapa de destino
 */
export const canMove = (steps: readonly Step[], from: StepId, to: StepId): boolean =>
  nextStepsOf(steps, from).includes(to);
