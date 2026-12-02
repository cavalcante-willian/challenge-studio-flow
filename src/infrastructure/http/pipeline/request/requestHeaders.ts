import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';
import { contentTypeHeader } from '@/infrastructure/http/pipeline/request/contentTypeHeader';

/**
 * Os cabeçalhos de uma requisição: o formato que se aceita, o formato do corpo (se há corpo) e o
 * gesto da pessoa. O `X-Request-Id` é o `ActionId`, e vai em toda requisição, para o log do
 * cliente e o do servidor poderem ser ligados.
 */
export const requestHeaders = (request: HttpRequest): Record<string, string> => ({
  Accept: 'application/json',
  ...contentTypeHeader(request),
  'X-Request-Id': request.actionId,
});
