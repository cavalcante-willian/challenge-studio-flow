import { type Board } from '@/domain/board/Board';
import { findScene } from '@/domain/board/findScene';
import { insertScene } from '@/domain/board/insertScene';
import { type Placement } from '@/domain/board/placement/Placement';
import { removeScene } from '@/domain/board/removeScene';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { type SceneId } from '@/domain/scene/id/SceneId';

/**
 * O quadro com a cena de `id` no lugar `placement`: sai da coluna em que está e entra na da etapa
 * nova, na ordem que a posição manda. É só o que a tela mostra enquanto a gravação não volta, e por
 * isso não carimba nada. Se a cena não está entre as carregadas, não há o que mover, e o quadro é o
 * mesmo.
 */
export const moveSceneTo = (board: Board, id: SceneId, placement: Placement): Board =>
  fromAbsence(findScene(board, id), () => board).resolve(
    (scene) => insertScene(removeScene(board, id), { ...scene, ...placement }),
    (unchanged) => unchanged,
  );
