import { type FieldErrors } from '@/domain/validation/FieldErrors';

/**
 * Junta dois conjuntos de erros de campo: as mensagens de um mesmo campo ficam na ordem em que
 * chegam, as do primeiro conjunto antes das do segundo, e um campo que só um tem passa como está.
 * Nenhum dos dois é alterado.
 */
export const mergeFieldErrors = (first: FieldErrors, second: FieldErrors): FieldErrors =>
  Object.entries(second).reduce<FieldErrors>(
    (merged, [field, messages]) => ({
      ...merged,
      [field]: [...(merged[field] ?? []), ...messages],
    }),
    first,
  );
