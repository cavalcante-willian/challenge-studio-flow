import { type ValidationError } from '@/domain/errors/validation/ValidationError';
import { type ValidationFailed } from '@/domain/errors/validation/ValidationFailed';
import { mergeFieldErrors } from '@/domain/validation/mergeFieldErrors';

/**
 * Cria o erro de formulário recusado: junta os `fieldErrors` de todos os `errors`, na ordem em que
 * vêm. A mensagem é geral, porque cada campo já traz a sua, e não repete nenhum valor digitado.
 */
export const validationFailedError = (errors: readonly ValidationError[]): ValidationFailed => ({
  category: 'validation',
  kind: 'validation-failed',
  code: 'SFL-VAL-FRM-001',
  message: 'Corrija os campos indicados.',
  fieldErrors: errors.reduce(
    (merged, { fieldErrors }) => mergeFieldErrors(merged, fieldErrors),
    {},
  ),
});
