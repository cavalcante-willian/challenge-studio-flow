import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';
import { isCancellation } from '@/infrastructure/http/pipeline/transport/isCancellation';

/** O tipo da falha de uma requisição que não estourou o prazo: foi cancelada, ou a rede falhou. */
export const cancelledOrNetwork = (error: unknown): TransportFailure['failureKind'] =>
  isCancellation(error) ? 'cancelled' : 'network';
