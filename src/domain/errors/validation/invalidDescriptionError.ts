import { type InvalidDescription } from '@/domain/errors/validation/InvalidDescription';
import { DESCRIPTION_MAX_LENGTH } from '@/domain/scene/description/DESCRIPTION_MAX_LENGTH';

/** Cria o erro de descrição inválida, preso ao campo `description`, sem repetir o texto. */
export const invalidDescriptionError = (): InvalidDescription => {
  const limit = `até ${DESCRIPTION_MAX_LENGTH} caracteres`;
  const message = `A descrição pode ter ${limit}, sem controle além da quebra de linha.`;
  return {
    category: 'validation',
    kind: 'invalid-description',
    code: 'SFL-VAL-DSC-001',
    message,
    fieldErrors: { description: [message] },
  };
};
