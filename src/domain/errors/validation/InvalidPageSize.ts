import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O tamanho de página pedido não serve: não é um inteiro de 1 até o teto da página. */
export interface InvalidPageSize extends ValidationErrorShape {
  readonly kind: 'invalid-page-size';
  readonly code: 'SFL-VAL-PAG-002';
}
