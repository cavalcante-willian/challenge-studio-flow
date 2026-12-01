import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O número de página pedido não serve: não é um inteiro a partir de 1. */
export interface InvalidPageNumber extends ValidationErrorShape {
  readonly kind: 'invalid-page-number';
  readonly code: 'SFL-VAL-PAG-001';
}
