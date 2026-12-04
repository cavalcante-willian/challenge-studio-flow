import { type SceneId } from '@/domain/scene/id/SceneId';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnView } from '@/presentation/board/ColumnView';

/** As props de um `Board`. */
export interface BoardProps {
  /** Uma coluna por etapa, na ordem do fluxo. */
  readonly columns: readonly ColumnView[];
  /** Zero ou uma mensagem de erro, em português, da última gravação que falhou. */
  readonly notice: readonly string[];
  /** Chamado com a etapa da coluna quando a pessoa pede para tentar de novo. */
  readonly onReload: (step: StepId) => void;
  /** Chamado com a etapa e a página que a coluna ofereceu, quando a pessoa pede mais. */
  readonly onLoadMore: (step: StepId, page: number) => void;
  /** Chamado com a cena e o alvo quando a pessoa solta uma cena sobre um alvo. */
  readonly onDrop: (activeId: string, overId: string) => void;
  /** Chamado com o id da cena quando a pessoa a abre. */
  readonly onOpen: (id: SceneId) => void;
}
