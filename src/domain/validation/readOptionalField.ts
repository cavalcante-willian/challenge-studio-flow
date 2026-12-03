import { type ValidationError } from '@/domain/errors/validation/ValidationError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { success } from '@/domain/result/success';
import { type NoField } from '@/domain/validation/NoField';

/**
 * Lê um campo que pode não ter sido informado. Ausente, não é lido nem recusado, e o resultado é
 * um objeto sem nenhuma chave; presente, passa por `parse`, e `place` põe o valor lido na chave do
 * campo (`(title) => ({ title })`), ou o erro do campo é devolvido. O texto vazio é um texto, e
 * `parse` decide se ele vale.
 */
export const readOptionalField = <T, P extends object>(
  text: string | undefined,
  parse: (text: string) => Result<T, ValidationError>,
  place: (value: T) => P,
): Result<NoField | P, ValidationError> =>
  text === undefined
    ? success<NoField | P, ValidationError>({})
    : mapResult<T, NoField | P, ValidationError>(parse(text), place);
