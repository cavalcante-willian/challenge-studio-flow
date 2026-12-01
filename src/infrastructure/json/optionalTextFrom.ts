import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { ABSENT_VALUES } from '@/infrastructure/json/ABSENT_VALUES';
import { textFrom } from '@/infrastructure/json/textFrom';

/**
 * Lê um campo opcional do JSON como texto. Ausente e `null` significam o mesmo, "sem valor", e
 * viram o texto vazio; qualquer outro tipo é `MalformedResponse`.
 */
export const optionalTextFrom = (value: unknown): Result<string, MalformedResponse> => {
  if (ABSENT_VALUES.includes(value)) return success<string, MalformedResponse>('');
  return textFrom(value);
};
