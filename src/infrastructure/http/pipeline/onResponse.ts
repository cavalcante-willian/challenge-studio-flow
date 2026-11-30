import { chainResultAsync } from '@/domain/result/chainResultAsync';
import { type Exchange } from '@/infrastructure/http/pipeline/Exchange';
import { type HttpOutcome } from '@/infrastructure/http/pipeline/HttpOutcome';
import { elapsedSince } from '@/infrastructure/http/pipeline/completion/elapsedSince';
// editorconfig-checker-disable-next-line
import { httpRequestCompleted } from '@/infrastructure/http/pipeline/completion/httpRequestCompleted';
import { observeBody } from '@/infrastructure/http/pipeline/completion/observeBody';
import { classify } from '@/infrastructure/http/pipeline/response/classify';
import { readBody } from '@/infrastructure/http/pipeline/response/readBody';

/**
 * O ramo em que houve resposta: registra a conclusão, **classifica pelo status** e só então lê o
 * corpo. A ordem é parte do contrato: classificar antes de ler faz um 500 em HTML virar
 * `UnexpectedStatus`, e não um erro de sintaxe do JSON.
 */
export const onResponse = (exchange: Exchange, response: Response): HttpOutcome => {
  httpRequestCompleted(
    exchange.log,
    exchange.request,
    response.status,
    elapsedSince(exchange.startedAt),
  );
  return chainResultAsync(classify(response, exchange.request), async (ok) =>
    observeBody(exchange, await readBody(ok)),
  );
};
