import { type FieldErrors } from '@/domain/validation/FieldErrors';

/**
 * As mensagens de erro de um campo, pelo nome dele, ou nenhuma. Um campo que o domínio não recusou
 * não tem chave nos erros, e o formulário não trata a ausência como um valor especial.
 *
 * @param fieldErrors - os erros de campo da leitura do formulário
 * @param field - o nome do campo
 */
export const errorsOfField = (fieldErrors: FieldErrors, field: string): readonly string[] =>
  fieldErrors[field] ?? [];
