import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * Um `HttpClient` só para teste: guarda os pedidos que recebeu, na ordem, e responde o que `reply`
 * mandar, como corpo. Os cabeçalhos da resposta são os de `headers`, e um que não está lá é
 * ausente. Serve para testar um adaptador sem montar o pipeline inteiro.
 */
export const httpClientFake = (
  reply: (request: HttpRequest) => Result<unknown, HttpFailure>,
  headers: Readonly<Record<string, string>> = {},
): HttpClient & { readonly requests: readonly HttpRequest[] } => {
  const requests: HttpRequest[] = [];
  return {
    requests,
    request: (request) => {
      requests.push(request);
      return Promise.resolve(
        mapResult(reply(request), (body) => ({ body, header: (name) => headers[name] ?? null })),
      );
    },
  };
};
