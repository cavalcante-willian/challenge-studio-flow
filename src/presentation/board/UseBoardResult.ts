import { type StepId } from '@/domain/step/StepId';
import { type ColumnView } from '@/presentation/board/ColumnView';

/** O que `useBoard` entrega à tela: as colunas e os dois pedidos que a pessoa pode fazer a elas. */
export interface UseBoardResult {
  /** Uma coluna por etapa, na ordem do fluxo. */
  readonly columns: readonly ColumnView[];
  /** Pede de novo a primeira página de uma coluna, por exemplo depois de uma falha. */
  readonly reload: (step: StepId) => void;
  /** Pede uma página de uma coluna, a que a própria coluna ofereceu. */
  readonly loadMore: (step: StepId, page: number) => void;
}
