import { type StepId } from '@/domain/step/StepId';
import { type ColumnView } from '@/presentation/board/ColumnView';

/** O que `useBoard` entrega à tela: as colunas, o aviso da última falha e os pedidos da pessoa. */
export interface UseBoardResult {
  /** Uma coluna por etapa, na ordem do fluxo. */
  readonly columns: readonly ColumnView[];
  /** Zero ou uma mensagem de erro, em português, da última gravação que falhou. */
  readonly notice: readonly string[];
  /** Pede de novo a primeira página de uma coluna, por exemplo depois de uma falha. */
  readonly reload: (step: StepId) => void;
  /** Pede uma página de uma coluna, a que a própria coluna ofereceu. */
  readonly loadMore: (step: StepId, page: number) => void;
  /** Solta a cena `activeId` sobre o alvo `overId`: se for um movimento permitido, ele acontece. */
  readonly drop: (activeId: string, overId: string) => void;
}
