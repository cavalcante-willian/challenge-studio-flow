import { type InvalidTransition } from '@/domain/errors/ruleViolation/InvalidTransition';
import { type StepId } from '@/domain/step/StepId';

/** Cria o erro de movimento recusado. A mensagem fala com quem arrastou a cena, sem jargão. */
export const invalidTransitionError = (from: StepId, to: StepId): InvalidTransition => ({
  category: 'rule-violation',
  kind: 'invalid-transition',
  code: 'SFL-REG-STP-001',
  message: 'Esta cena só pode avançar para a etapa seguinte.',
  fieldErrors: {},
  from,
  to,
});
