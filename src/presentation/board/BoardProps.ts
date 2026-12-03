import { type StepId } from '@/domain/step/StepId';
import { type ColumnView } from '@/presentation/board/ColumnView';

/** As props de um `Board`. */
export interface BoardProps {
  /** Uma coluna por etapa, na ordem do fluxo. */
  readonly columns: readonly ColumnView[];
  /** Chamado com a etapa da coluna quando a pessoa pede para tentar de novo. */
  readonly onReload: (step: StepId) => void;
  /** Chamado com a etapa e a página que a coluna ofereceu, quando a pessoa pede mais. */
  readonly onLoadMore: (step: StepId, page: number) => void;
}
