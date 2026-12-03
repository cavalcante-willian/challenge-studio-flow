import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { initialBoardViewState } from '@/presentation/board/state/initialBoardViewState';

/** O estado da tela do quadro para os testes: o inicial, com o que `overrides` trocar. */
export const aBoardViewState = (overrides: Partial<BoardViewState> = {}): BoardViewState => ({
  ...initialBoardViewState,
  ...overrides,
});
