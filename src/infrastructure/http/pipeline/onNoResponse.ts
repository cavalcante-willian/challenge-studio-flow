import { failure } from '@/domain/result/failure';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';
import { type Exchange } from '@/infrastructure/http/pipeline/Exchange';
import { type HttpOutcome } from '@/infrastructure/http/pipeline/HttpOutcome';
import { elapsedSince } from '@/infrastructure/http/pipeline/completion/elapsedSince';
import { loggerByFailureKind } from '@/infrastructure/http/pipeline/completion/loggerByFailureKind';
import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';

/**
 * O ramo em que não houve resposta: registra o que aconteceu e devolve a falha. O evento sai da
 * tabela `loggerByFailureKind`: uma requisição cancelada por quem a pediu é registrada como
 * superada (`debug`), e não como falha, porque o resultado dela nunca é lido.
 */
export const onNoResponse = (exchange: Exchange, transport: TransportFailure): HttpOutcome => {
  loggerByFailureKind[transport.failureKind](
    exchange.log,
    exchange.request,
    elapsedSince(exchange.startedAt),
  );
  return Promise.resolve(failure<HttpFailure, HttpSuccess>(transport.failure));
};
