import { type InvalidInstant } from '@/domain/errors/validation/InvalidInstant';

/** Cria o erro de instante inválido. */
export const invalidInstantError = (): InvalidInstant => ({
  category: 'validation',
  kind: 'invalid-instant',
  code: 'SFL-VAL-INS-001',
  message: 'Instante inválido.',
  fieldErrors: {},
});
