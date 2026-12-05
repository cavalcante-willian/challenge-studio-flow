import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { initialBoardViewStateOf } from '@/presentation/board/state/initialBoardViewStateOf';

import { aSteps } from '@tests/support/factories/aSteps';

/**
 * O estado da tela do quadro para os testes: o inicial das cinco etapas de `aSteps`, com o que
 * `overrides` trocar.
 */
export const aBoardViewState = (overrides: Partial<BoardViewState> = {}): BoardViewState => ({
  ...initialBoardViewStateOf(aSteps()),
  ...overrides,
});
