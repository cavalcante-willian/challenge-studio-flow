import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';
import { requestHeaders } from '@/infrastructure/http/pipeline/request/requestHeaders';

/**
 * As opções do `fetch` para o pedido: verbo, cabeçalhos, corpo em JSON, um prazo e nenhuma
 * credencial. Toda chamada tem prazo, e o `credentials: 'omit'` torna explícito que o cliente não
 * envia cookie.
 */
export const requestInit = (request: HttpRequest, timeoutMs: number): RequestInit => ({
  method: request.method,
  headers: requestHeaders(request),
  body: JSON.stringify(request.body),
  signal: AbortSignal.timeout(timeoutMs),
  credentials: 'omit',
});
