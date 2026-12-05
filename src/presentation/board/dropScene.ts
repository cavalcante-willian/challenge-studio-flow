import { type Board } from '@/domain/board/Board';
import { type DropSceneDeps } from '@/presentation/board/DropSceneDeps';
import { moveIntentOf } from '@/presentation/board/dnd/moveIntentOf';
import { runMove } from '@/presentation/board/runMove';

/**
 * Trata uma cena solta sobre um alvo. Se é um movimento permitido, `runMove` o faz: a tela o
 * mostra na hora, marcado como pendente, e o caso de uso o grava. Se não é, a cena simplesmente
 * volta ao lugar, sem alarme e sem pedido ao servidor. Nunca rejeita.
 *
 * @param deps - o caso de uso, as etapas da produção, os identificadores e por onde contar o
 *   resultado
 * @param board - o quadro como a tela o mostra
 * @param activeId - o identificador da cena arrastada
 * @param overId - o identificador do alvo
 */
export const dropScene = (
  deps: DropSceneDeps,
  board: Board,
  activeId: string,
  overId: string,
): Promise<void> =>
  moveIntentOf(board, deps.steps, activeId, overId).resolve(
    (intent) => runMove(deps, intent),
    () => Promise.resolve(),
  );
