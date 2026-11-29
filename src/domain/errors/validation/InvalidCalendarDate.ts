import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O texto informado não é uma data de calendário: formato errado ou dia que não existe. */
export interface InvalidCalendarDate extends ValidationErrorShape {
  readonly kind: 'invalid-calendar-date';
  readonly code: 'SFL-VAL-DAT-001';
}
