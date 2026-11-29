import { type Column } from '@/domain/board/Column';
import { type Scene } from '@/domain/scene/Scene';
import { isBefore } from '@/domain/scene/order/isBefore';

/** A cena já está na coluna, acima da cena sobre a qual foi solta: ela está descendo. */
export const isMovingDownWithin = (column: Column, moving: Scene, under: Scene): boolean =>
  column.step === moving.step && isBefore(moving, under);
