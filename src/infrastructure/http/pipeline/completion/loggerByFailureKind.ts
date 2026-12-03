import { type NoResponseLogger } from '@/infrastructure/http/pipeline/completion/NoResponseLogger';
import { httpRequestFailed } from '@/infrastructure/http/pipeline/completion/httpRequestFailed';
import { requestSuperseded } from '@/infrastructure/http/pipeline/completion/requestSuperseded';
import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';

/**
 * O registro de cada tipo de requisição sem resposta, escrito como dado: o tipo decide o evento, e
 * não um `if`. A rede que falha e o prazo que estoura são falhas (`http.request_failed`, `error`);
 * o cancelamento por quem pediu não é, e é só `http.request_superseded`, em `debug`. O compilador
 * exige uma entrada por tipo, então um tipo novo não fica sem registro.
 */
export const loggerByFailureKind: Record<TransportFailure['failureKind'], NoResponseLogger> = {
  network: (log, request, durationMs) => httpRequestFailed(log, request, 'network', durationMs),
  timeout: (log, request, durationMs) => httpRequestFailed(log, request, 'timeout', durationMs),
  cancelled: requestSuperseded,
};
