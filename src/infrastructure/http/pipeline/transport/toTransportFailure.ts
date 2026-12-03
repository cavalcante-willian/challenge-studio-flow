import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';
import { cancelledOrNetwork } from '@/infrastructure/http/pipeline/transport/cancelledOrNetwork';
import { isTimeout } from '@/infrastructure/http/pipeline/transport/isTimeout';

/**
 * Converte o que o `fetch` lançou em falha de domínio. O prazo estourado, o cancelamento por quem
 * pediu e a rede indisponível viram `NetworkFailure`, e só o log os distingue; nada da exceção vai
 * à tela. O valor de uma requisição cancelada nunca é lido: quem cancelou já descartou o pedido.
 */
export const toTransportFailure = (error: unknown): TransportFailure => ({
  failure: networkFailureError(),
  failureKind: isTimeout(error) ? 'timeout' : cancelledOrNetwork(error),
});
