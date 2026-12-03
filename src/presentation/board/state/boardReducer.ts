import { matchKind } from '@/domain/match/matchKind';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { boardTransitions } from '@/presentation/board/state/boardTransitions';

/**
 * O único escritor do estado da tela do quadro: só despacha, por tabela, e cada ação é uma função
 * própria. Devolve um estado novo, e nunca muda o recebido.
 *
 * @param state - o estado atual
 * @param action - o que aconteceu
 * @returns o estado depois da ação
 */
export const boardReducer = (state: BoardViewState, action: BoardAction): BoardViewState =>
  matchKind(action, boardTransitions(state));
