import { type ProductionsView } from '@/presentation/production/ProductionsView';

/** As props de um `ProductionPicker`. */
export interface ProductionPickerProps {
  /** As produções, como a tela as mostra. */
  readonly view: ProductionsView;
  /** O id da produção que vale agora, ou o texto vazio enquanto não há produção. */
  readonly value: string;
  /** Chamado com o id da produção que a pessoa escolheu. */
  readonly onChange: (id: string) => void;
  /** Chamado quando a pessoa pede para buscar as produções de novo. */
  readonly onRetry: () => void;
}
