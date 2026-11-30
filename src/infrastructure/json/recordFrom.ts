import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { isRecord } from '@/infrastructure/json/isRecord';

/** Lê o JSON como um objeto, ou `MalformedResponse` se ele é outra coisa. */
export const recordFrom = (body: unknown): Result<Record<string, unknown>, MalformedResponse> => {
  if (isRecord(body)) return success<Record<string, unknown>, MalformedResponse>(body);
  return failure<MalformedResponse, Record<string, unknown>>(malformedResponseError());
};
