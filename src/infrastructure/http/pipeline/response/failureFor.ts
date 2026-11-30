import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';
import { failureByStatus } from '@/infrastructure/http/pipeline/response/failureByStatus';

/**
 * A falha de domínio de um status de erro: a que a tabela dá, ou `UnexpectedStatus` com o status.
 * Decide pelo status, e nunca pelo corpo: o 400 e o 500 do servidor do desafio respondem HTML.
 */
export const failureFor = (status: number, request: HttpRequest): HttpFailure =>
  (failureByStatus.get(status) ?? (() => unexpectedStatusError(status)))(request);
