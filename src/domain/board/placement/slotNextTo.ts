import { type Column } from '@/domain/board/Column';
import { isMovingDownWithin } from '@/domain/board/placement/isMovingDownWithin';
import { othersInColumn } from '@/domain/board/placement/othersInColumn';
import { type Scene } from '@/domain/scene/Scene';
import { isBefore } from '@/domain/scene/order/isBefore';

/**
 * O encaixe em que a cena solta sobre `under` fica: no lugar dela. Vindo de cima, a cena passa
 * para depois de `under`; vindo de baixo ou de outra coluna, fica antes.
 */
export const slotNextTo = (column: Column, moving: Scene, under: Scene): number =>
  othersInColumn(column, moving).filter((scene) => isBefore(scene, under)).length +
  Number(isMovingDownWithin(column, moving, under));
