import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O local de gravação informado não serve: é longo demais ou tem caractere de controle. */
export interface InvalidRecordLocation extends ValidationErrorShape {
  readonly kind: 'invalid-record-location';
  readonly code: 'SFL-VAL-LOC-001';
}
