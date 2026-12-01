import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O total informado não serve: não é um inteiro não negativo. */
export interface InvalidTotalCount extends ValidationErrorShape {
  readonly kind: 'invalid-total-count';
  readonly code: 'SFL-VAL-PAG-003';
}
