import { failure } from '@/domain/result/failure';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';
import { type Exchange } from '@/infrastructure/http/pipeline/Exchange';
import { type HttpOutcome } from '@/infrastructure/http/pipeline/HttpOutcome';
import { elapsedSince } from '@/infrastructure/http/pipeline/completion/elapsedSince';
import { httpRequestFailed } from '@/infrastructure/http/pipeline/completion/httpRequestFailed';
import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';

/** O ramo em que não houve resposta: registra a falha de transporte e a devolve como falha. */
export const onNoResponse = (exchange: Exchange, transport: TransportFailure): HttpOutcome => {
  httpRequestFailed(
    exchange.log,
    exchange.request,
    transport.failureKind,
    elapsedSince(exchange.startedAt),
  );
  return Promise.resolve(failure<HttpFailure, HttpSuccess>(transport.failure));
};
