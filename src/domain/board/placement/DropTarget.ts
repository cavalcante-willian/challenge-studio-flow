import { type Placement } from '@/domain/board/placement/Placement';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';
import { type PositionError } from '@/domain/scene/position/PositionError';

/**
 * Onde uma cena pode ser solta. Cada alvo sabe calcular o lugar em que a cena fica, e quem
 * chama não precisa saber de que tipo de alvo se trata.
 */
export interface DropTarget {
  placementFor(moving: Scene): Result<Placement, PositionError>;
}
