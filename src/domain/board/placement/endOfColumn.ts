import { type Column } from '@/domain/board/Column';
import { type Result } from '@/domain/result/Result';
import { type Position } from '@/domain/scene/position/Position';
import { type PositionError } from '@/domain/scene/position/PositionError';
import { gapAtSlot } from '@/domain/scene/position/gapAtSlot';
import { positionBetween } from '@/domain/scene/position/positionBetween';

/**
 * A posição do fim da coluna: a da última cena mais o espaçamento, ou o primeiro espaçamento numa
 * coluna vazia. É `NoRoomForPosition` ou `InvalidPosition` quando a posição não cabe. Vale para as
 * cenas que a coluna traz: uma cena que o servidor tem e a coluna ainda não carregou pode estar
 * depois da última.
 */
export const endOfColumn = (column: Column): Result<Position, PositionError> =>
  positionBetween(
    gapAtSlot(
      column.scenes.map((scene) => scene.position),
      column.scenes.length,
    ),
  );
