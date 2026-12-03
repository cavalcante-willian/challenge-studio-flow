import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O texto informado não é um identificador de produção: está vazio, ou só tem espaços. */
export interface InvalidProductionId extends ValidationErrorShape {
  readonly kind: 'invalid-production-id';
  readonly code: 'SFL-VAL-PRD-001';
}
