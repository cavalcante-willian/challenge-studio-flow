import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/**
 * Lê o corpo de uma resposta de sucesso como JSON, e o entrega como `unknown`: ele só vira um tipo
 * do domínio depois de validado. Um corpo que não é JSON é `MalformedResponse`, e o texto dele não
 * vai ao erro.
 */
export const readBody = async (response: Response): Promise<Result<unknown, MalformedResponse>> => {
  try {
    const body: unknown = await response.json();
    return success<unknown, MalformedResponse>(body);
  } catch {
    return failure<MalformedResponse, unknown>(malformedResponseError());
  }
};
