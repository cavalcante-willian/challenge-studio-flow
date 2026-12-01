import { type Instant } from '@/domain/time/instant/Instant';

/**
 * Contrato de quem diz que momento é este: o domínio não lê o relógio, e quem precisa do instante
 * atual o pede a esta porta. Em produção o adaptador lê o relógio do sistema; no teste, um
 * instante fixo. É uma das duas operações do relógio: a outra, o dia de hoje, só nasce com quem a
 * use.
 */
export interface InstantSource {
  /** Devolve o instante atual. */
  now(): Instant;
}
