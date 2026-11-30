import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** A data de gravação escolhida é anterior a hoje. */
export interface RecordDateInPast extends ValidationErrorShape {
  readonly kind: 'record-date-in-past';
  readonly code: 'SFL-VAL-DAT-002';
}
