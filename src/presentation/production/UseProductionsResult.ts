import { type ProductionsView } from '@/presentation/production/ProductionsView';

/** O que `useProductions` entrega à tela. */
export interface UseProductionsResult {
  /** As produções, como a tela as mostra agora. */
  readonly view: ProductionsView;
  /** Pede as produções de novo, e a tela volta a carregar. */
  readonly reload: () => void;
}
