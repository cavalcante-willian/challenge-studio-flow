import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O texto informado não é um instante: formato errado, ou uma data ou hora que não existe. */
export interface InvalidInstant extends ValidationErrorShape {
  readonly kind: 'invalid-instant';
  readonly code: 'SFL-VAL-INS-001';
}
