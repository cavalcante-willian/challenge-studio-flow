import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O número informado não pode ser uma posição: fracionário, negativo ou fora do alcance. */
export interface InvalidPosition extends ValidationErrorShape {
  readonly kind: 'invalid-position';
  readonly code: 'SFL-VAL-POS-001';
}
