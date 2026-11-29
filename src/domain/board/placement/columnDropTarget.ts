import { type Column } from '@/domain/board/Column';
import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { othersInColumn } from '@/domain/board/placement/othersInColumn';
import { placeInSlot } from '@/domain/board/placement/placeInSlot';

/** Soltar sobre a coluna: a cena vai para o fim dela. */
export const columnDropTarget = (column: Column): DropTarget => ({
  placementFor: (moving) => placeInSlot(column, moving, othersInColumn(column, moving).length),
});
