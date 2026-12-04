import { type Board } from '@/domain/board/Board';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnView } from '@/presentation/board/ColumnView';

/** O que `useBoard` entrega à tela: as colunas, o aviso da última falha e os pedidos da pessoa. */
export interface UseBoardResult {
  /** Uma coluna por etapa, na ordem do fluxo. */
  readonly columns: readonly ColumnView[];
  /** O quadro como a tela o mostra, com os movimentos pendentes: de onde saem os alvos. */
  readonly board: Board;
  /** Zero ou uma mensagem de erro, em português, da última gravação que falhou. */
  readonly notice: readonly string[];
  /** Pede de novo a primeira página de uma coluna, por exemplo depois de uma falha. */
  readonly reload: (step: StepId) => void;
  /** Pede uma página de uma coluna, a que a própria coluna ofereceu. */
  readonly loadMore: (step: StepId, page: number) => void;
  /** Solta a cena `activeId` sobre o alvo `overId`: se for um movimento permitido, ele acontece. */
  readonly drop: (activeId: string, overId: string) => void;
  /** Conta ao quadro uma cena que o servidor confirmou, criada ou editada. */
  readonly sceneSaved: (scene: Scene) => void;
}
