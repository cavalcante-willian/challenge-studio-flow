import { type SceneId } from '@/domain/scene/id/SceneId';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnView } from '@/presentation/board/ColumnView';

/** As props de um `BoardColumn`. */
export interface BoardColumnProps {
  /** A coluna como a tela a mostra. */
  readonly column: ColumnView;
  /** Chamado com a etapa da coluna quando a pessoa pede para tentar de novo. */
  readonly onReload: (step: StepId) => void;
  /** Chamado com a etapa e a página que a coluna ofereceu, quando a pessoa pede mais. */
  readonly onLoadMore: (step: StepId, page: number) => void;
  /** Chamado com o id da cena quando a pessoa a abre. */
  readonly onOpen: (id: SceneId) => void;
}
