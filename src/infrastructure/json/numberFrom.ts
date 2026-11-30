import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/** Lê um campo do JSON como número, ou `MalformedResponse` se ele é de outro tipo. */
export const numberFrom = (value: unknown): Result<number, MalformedResponse> => {
  if (typeof value === 'number') return success<number, MalformedResponse>(value);
  return failure<MalformedResponse, number>(malformedResponseError());
};
