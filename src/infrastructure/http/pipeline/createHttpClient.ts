import { type HttpClient } from '@/infrastructure/http/contract/HttpClient';
import { type HttpClientConfig } from '@/infrastructure/http/contract/HttpClientConfig';
import { type HttpOutcome } from '@/infrastructure/http/pipeline/HttpOutcome';
import { monotonicNow } from '@/infrastructure/http/pipeline/completion/monotonicNow';
import { onNoResponse } from '@/infrastructure/http/pipeline/onNoResponse';
import { onResponse } from '@/infrastructure/http/pipeline/onResponse';
import { buildUrl } from '@/infrastructure/http/pipeline/request/buildUrl';
import { requestInit } from '@/infrastructure/http/pipeline/request/requestInit';
import { send } from '@/infrastructure/http/pipeline/transport/send';

/**
 * Monta o cliente HTTP. É só a ordem: mede o tempo, monta a URL e as opções, envia, e então
 * segue pelo ramo em que houve resposta ou pelo em que não houve. Cada ramo mora no seu arquivo, e
 * nada lança: toda saída é um `Result`.
 */
export const createHttpClient = (config: HttpClientConfig): HttpClient => ({
  request: async (request) => {
    const exchange = { log: config.log, request, startedAt: monotonicNow() };
    const sent = await send(
      config.fetcher,
      buildUrl(config.baseUrl, request.path, request.query),
      requestInit(request, config.timeoutMs),
    );
    return sent.resolve<HttpOutcome>(
      (response) => onResponse(exchange, response),
      (transport) => onNoResponse(exchange, transport),
    );
  },
});
