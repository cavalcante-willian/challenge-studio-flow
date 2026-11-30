import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O número informado não é uma das etapas do fluxo. */
export interface InvalidStepId extends ValidationErrorShape {
  readonly kind: 'invalid-step-id';
  readonly code: 'SFL-VAL-STP-001';
}
