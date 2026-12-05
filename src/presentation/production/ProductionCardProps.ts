import { type Production } from '@/domain/production/Production';

/** As props de um `ProductionCard`. */
export interface ProductionCardProps {
  /** A produção que o cartão mostra e abre. */
  readonly production: Production;
}
