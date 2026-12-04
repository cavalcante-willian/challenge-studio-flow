import { type Board } from '@/domain/board/Board';
import { findScene } from '@/domain/board/findScene';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { mapError } from '@/domain/result/mapError';
import { type Scene } from '@/domain/scene/Scene';
import { parseSceneId } from '@/domain/scene/id/parseSceneId';
import { type NoMove } from '@/presentation/board/dnd/NoMove';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

/**
 * A cena que se arrasta, a partir do identificador que a biblioteca de arrastar guarda. Um
 * identificador que não é de nenhuma cena do quadro não é um movimento.
 *
 * @param board - o quadro como a tela o mostra
 * @param activeId - o identificador da cena arrastada
 */
export const activeSceneOf = (board: Board, activeId: string): Result<Scene, NoMove> =>
  chainResult(
    mapError(parseSceneId(activeId), () => nothingToMove),
    (id) => fromAbsence(findScene(board, id), () => nothingToMove),
  );
