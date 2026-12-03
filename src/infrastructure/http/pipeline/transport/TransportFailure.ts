import { type NetworkFailure } from '@/domain/errors/integration/NetworkFailure';

/**
 * A requisição não obteve resposta. Guarda o erro de domínio e o que o log registra: se foi o
 * prazo que estourou (`timeout`), se quem a pediu a cancelou (`cancelled`) ou se a rede falhou
 * (`network`).
 */
export interface TransportFailure {
  readonly failure: NetworkFailure;
  readonly failureKind: 'network' | 'timeout' | 'cancelled';
}
