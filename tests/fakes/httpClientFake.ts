import { type Result } from '@/domain/result/Result';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * Um `HttpClient` só para teste: guarda os pedidos que recebeu, na ordem, e responde o que `reply`
 * mandar. Serve para testar um adaptador sem montar o pipeline inteiro.
 */
export const httpClientFake = (
  reply: (request: HttpRequest) => Result<unknown, HttpFailure>,
): HttpClient & { readonly requests: readonly HttpRequest[] } => {
  const requests: HttpRequest[] = [];
  return {
    requests,
    request: (request) => {
      requests.push(request);
      return Promise.resolve(reply(request));
    },
  };
};
