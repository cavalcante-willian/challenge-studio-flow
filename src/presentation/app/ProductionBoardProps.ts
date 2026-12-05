import { type ProductionId } from '@/domain/production/id/ProductionId';

/** As props de um `ProductionBoard`. */
export interface ProductionBoardProps {
  /** A produção cujo quadro a página mostra. */
  readonly productionId: ProductionId;
}
