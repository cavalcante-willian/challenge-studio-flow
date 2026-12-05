import { type ProductionsView } from '@/presentation/production/ProductionsView';

/** As props de um `ProductionList`. */
export interface ProductionListProps {
  /** As produções como a tela as tem: chegando, com falha ou prontas. */
  readonly view: ProductionsView;
  /** Chamado quando a pessoa pede para buscar as produções de novo. */
  readonly onRetry: () => void;
}
