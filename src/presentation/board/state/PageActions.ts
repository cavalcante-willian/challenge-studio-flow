import { type TotalCount } from '@/domain/page/TotalCount';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';
import { type BoardAction } from '@/presentation/board/state/BoardAction';

/**
 * As três ações de um pedido de página: ao pedir, ao receber e ao falhar. A primeira página e as
 * seguintes têm cada uma a sua, e quem carrega a página não sabe de qual se trata.
 */
export interface PageActions {
  readonly requested: (step: StepId) => BoardAction;
  readonly loaded: (step: StepId, scenes: readonly Scene[], total: TotalCount) => BoardAction;
  readonly failed: (step: StepId, message: string) => BoardAction;
}
