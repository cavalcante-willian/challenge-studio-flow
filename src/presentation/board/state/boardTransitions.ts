import { type Handlers } from '@/domain/match/Handlers';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { firstPageFailed } from '@/presentation/board/state/firstPageFailed';
import { firstPageLoaded } from '@/presentation/board/state/firstPageLoaded';
import { firstPageRequested } from '@/presentation/board/state/firstPageRequested';
import { moveRefused } from '@/presentation/board/state/moveRefused';
import { moveRequested } from '@/presentation/board/state/moveRequested';
import { moveSucceeded } from '@/presentation/board/state/moveSucceeded';
import { nextPageFailed } from '@/presentation/board/state/nextPageFailed';
import { nextPageLoaded } from '@/presentation/board/state/nextPageLoaded';
import { nextPageRequested } from '@/presentation/board/state/nextPageRequested';
import { sceneSaved } from '@/presentation/board/state/sceneSaved';

/**
 * A tabela das transições: para cada ação, a função que muda o estado. Uma ação nova que não entra
 * aqui não compila.
 *
 * @param state - o estado a que a ação se aplica
 */
export const boardTransitions = (state: BoardViewState): Handlers<BoardAction, BoardViewState> => ({
  firstPageRequested: ({ step }) => firstPageRequested(state, step),
  firstPageLoaded: ({ step, scenes, total }) => firstPageLoaded(state, step, scenes, total),
  firstPageFailed: ({ step, message }) => firstPageFailed(state, step, message),
  nextPageRequested: ({ step }) => nextPageRequested(state, step),
  nextPageLoaded: ({ step, scenes, total }) => nextPageLoaded(state, step, scenes, total),
  nextPageFailed: ({ step, message }) => nextPageFailed(state, step, message),
  moveRequested: ({ move }) => moveRequested(state, move),
  moveSucceeded: ({ id, scene }) => moveSucceeded(state, id, scene),
  moveRefused: ({ id, message }) => moveRefused(state, id, message),
  sceneSaved: ({ scene }) => sceneSaved(state, scene),
});
