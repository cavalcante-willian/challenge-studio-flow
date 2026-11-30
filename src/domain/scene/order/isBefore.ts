import { type Scene } from '@/domain/scene/Scene';
import { compareScenes } from '@/domain/scene/order/compareScenes';

/** A cena `a` vem antes de `b` na ordem de uma coluna. */
export const isBefore = (a: Scene, b: Scene): boolean => compareScenes(a, b) < 0;
