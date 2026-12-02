import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/**
 * Lê o JSON como uma lista, ou `MalformedResponse` se ele é outra coisa. Cada item continua
 * `unknown`: quem usa a lista valida um por um.
 */
export const arrayFrom = (value: unknown): Result<readonly unknown[], MalformedResponse> => {
  if (Array.isArray(value)) return success<readonly unknown[], MalformedResponse>(value);
  return failure<MalformedResponse, readonly unknown[]>(malformedResponseError());
};
