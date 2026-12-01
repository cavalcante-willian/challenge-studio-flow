import { type InvalidRecordLocation } from '@/domain/errors/validation/InvalidRecordLocation';
import { RECORD_LOCATION_MAX_LENGTH } from '@/domain/scene/location/RECORD_LOCATION_MAX_LENGTH';

/** Cria o erro de local inválido, preso ao campo `recordLocation`, sem repetir o texto. */
export const invalidRecordLocationError = (): InvalidRecordLocation => {
  const limit = `até ${RECORD_LOCATION_MAX_LENGTH} caracteres`;
  const message = `O local pode ter ${limit}, sem caracteres de controle.`;
  return {
    category: 'validation',
    kind: 'invalid-record-location',
    code: 'SFL-VAL-LOC-001',
    message,
    fieldErrors: { recordLocation: [message] },
  };
};
