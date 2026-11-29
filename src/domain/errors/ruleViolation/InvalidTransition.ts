// editorconfig-checker-disable-next-line
import { type RuleViolationErrorShape } from '@/domain/errors/ruleViolation/RuleViolationErrorShape';
import { type StepId } from '@/domain/step/StepId';

/**
 * A cena foi movida para uma etapa que o fluxo não permite a partir de onde ela está: pular
 * etapa, voltar ou sair da última. Guarda a origem e o destino pedidos.
 */
export interface InvalidTransition extends RuleViolationErrorShape {
  readonly kind: 'invalid-transition';
  readonly code: 'SFL-REG-STP-001';
  readonly from: StepId;
  readonly to: StepId;
}
