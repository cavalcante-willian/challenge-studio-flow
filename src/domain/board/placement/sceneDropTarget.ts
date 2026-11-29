import { type Column } from '@/domain/board/Column';
import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { placeInSlot } from '@/domain/board/placement/placeInSlot';
import { slotNextTo } from '@/domain/board/placement/slotNextTo';
import { type Scene } from '@/domain/scene/Scene';

/** Soltar sobre outra cena da coluna: a cena movida ocupa o lugar dela. */
export const sceneDropTarget = (column: Column, under: Scene): DropTarget => ({
  placementFor: (moving) => placeInSlot(column, moving, slotNextTo(column, moving, under)),
});
