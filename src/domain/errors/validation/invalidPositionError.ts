import { type InvalidPosition } from '@/domain/errors/validation/InvalidPosition';

/** Cria o erro de posição inválida. */
export const invalidPositionError = (): InvalidPosition => ({
  category: 'validation',
  kind: 'invalid-position',
  code: 'SFL-VAL-POS-001',
  message: 'Posição inválida.',
  fieldErrors: {},
});
