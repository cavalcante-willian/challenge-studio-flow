import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O ambiente de execução não traz uma configuração que sirva: falta ou está malformada. */
export interface InvalidEnvironment extends ValidationErrorShape {
  readonly kind: 'invalid-environment';
  readonly code: 'SFL-VAL-ENV-001';
}
