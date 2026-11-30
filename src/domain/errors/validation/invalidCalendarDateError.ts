import { type InvalidCalendarDate } from '@/domain/errors/validation/InvalidCalendarDate';

/** Cria o erro de data inválida. */
export const invalidCalendarDateError = (): InvalidCalendarDate => ({
  category: 'validation',
  kind: 'invalid-calendar-date',
  code: 'SFL-VAL-DAT-001',
  message: 'Informe uma data válida.',
  fieldErrors: {},
});
