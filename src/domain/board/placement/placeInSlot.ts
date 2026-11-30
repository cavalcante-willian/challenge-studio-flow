import { type Column } from '@/domain/board/Column';
import { type Placement } from '@/domain/board/placement/Placement';
import { othersInColumn } from '@/domain/board/placement/othersInColumn';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { type PositionError } from '@/domain/scene/position/PositionError';
import { gapAtSlot } from '@/domain/scene/position/gapAtSlot';
import { positionBetween } from '@/domain/scene/position/positionBetween';

/**
 * O lugar da cena movida no encaixe `slot` da coluna, contado sem ela: 0 é antes da primeira
 * cena, e o número de cenas restantes é depois da última.
 */
export const placeInSlot = (
  column: Column,
  moving: Scene,
  slot: number,
): Result<Placement, PositionError> =>
  mapResult(
    positionBetween(
      gapAtSlot(
        othersInColumn(column, moving).map((scene) => scene.position),
        slot,
      ),
    ),
    (position) => ({ step: column.step, position }),
  );
