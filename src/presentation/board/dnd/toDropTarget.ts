import { type Board } from '@/domain/board/Board';
import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type NoDropTarget } from '@/presentation/board/dnd/NoDropTarget';
import { columnTargetOf } from '@/presentation/board/dnd/columnTargetOf';
import { sceneTargetOf } from '@/presentation/board/dnd/sceneTargetOf';

/**
 * Traduz o que a biblioteca de arrastar diz estar sob a cena, o identificador de um alvo, no alvo
 * da soltura do domínio: soltar sobre uma coluna leva a cena ao fim dela, e soltar sobre outra cena
 * a põe no lugar dessa. Os identificadores têm o formato que `columnDropId` e o id da cena dão, e
 * por isso a biblioteca pode ser trocada sem mexer no resto.
 *
 * @param board - o quadro como a tela o mostra
 * @param overId - o identificador do alvo
 * @returns o alvo, ou `NoDropTarget` quando o identificador não é de nada do quadro
 */
export const toDropTarget = (board: Board, overId: string): Result<DropTarget, NoDropTarget> =>
  columnTargetOf(board, overId).resolve(
    (target) => success<DropTarget, NoDropTarget>(target),
    () => sceneTargetOf(board, overId),
  );
