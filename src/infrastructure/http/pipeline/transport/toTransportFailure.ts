import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';
import { isTimeout } from '@/infrastructure/http/pipeline/transport/isTimeout';

/**
 * Converte o que o `fetch` lançou em falha de domínio. O prazo estourado e a rede indisponível
 * viram `NetworkFailure`, e só o log os distingue; nada da exceção vai à tela.
 */
export const toTransportFailure = (error: unknown): TransportFailure => ({
  failure: networkFailureError(),
  failureKind: isTimeout(error) ? 'timeout' : 'network',
});
