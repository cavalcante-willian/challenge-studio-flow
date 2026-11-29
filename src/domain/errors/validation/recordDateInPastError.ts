import { type RecordDateInPast } from '@/domain/errors/validation/RecordDateInPast';

/** Cria o erro de data de gravação no passado, preso ao campo `recordDate`. */
export const recordDateInPastError = (): RecordDateInPast => {
  const message = 'A data de gravação não pode ser anterior a hoje.';
  return {
    category: 'validation',
    kind: 'record-date-in-past',
    code: 'SFL-VAL-DAT-002',
    message,
    fieldErrors: { recordDate: [message] },
  };
};
