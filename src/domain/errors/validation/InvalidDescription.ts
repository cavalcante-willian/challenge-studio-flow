import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** A descrição informada não serve: é longa demais ou tem caractere de controle. */
export interface InvalidDescription extends ValidationErrorShape {
  readonly kind: 'invalid-description';
  readonly code: 'SFL-VAL-DSC-001';
}
