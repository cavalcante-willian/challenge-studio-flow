import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/** Lê um campo do JSON como texto, ou `MalformedResponse` se ele é de outro tipo. */
export const textFrom = (value: unknown): Result<string, MalformedResponse> => {
  if (typeof value === 'string') return success<string, MalformedResponse>(value);
  return failure<MalformedResponse, string>(malformedResponseError());
};
