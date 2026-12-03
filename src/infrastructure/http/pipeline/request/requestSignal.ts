import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * O sinal da requisição: toda chamada tem prazo (`AbortSignal.timeout`), e, quando quem pediu deu
 * um sinal, ele se combina com o prazo, e a requisição aborta pelo que vier primeiro.
 */
export const requestSignal = (request: HttpRequest, timeoutMs: number): AbortSignal =>
  AbortSignal.any(
    request.signal === undefined
      ? [AbortSignal.timeout(timeoutMs)]
      : [AbortSignal.timeout(timeoutMs), request.signal],
  );
