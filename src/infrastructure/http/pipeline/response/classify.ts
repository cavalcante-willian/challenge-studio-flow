import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';
import { failureFor } from '@/infrastructure/http/pipeline/response/failureFor';

/**
 * Decide pelo status, antes de olhar o corpo: uma resposta de sucesso segue adiante, e uma de erro
 * vira a falha de domínio do status. Classificar antes de ler faz um 500 em HTML cair como
 * `UnexpectedStatus`, e não como erro de sintaxe do JSON.
 */
export const classify = (
  response: Response,
  request: HttpRequest,
): Result<Response, HttpFailure> => {
  if (response.ok) return success<Response, HttpFailure>(response);
  return failure<HttpFailure, Response>(failureFor(response.status, request));
};
