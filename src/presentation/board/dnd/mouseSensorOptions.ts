import { DRAG_DISTANCE_PX } from '@/presentation/board/dnd/DRAG_DISTANCE_PX';

/** As opções do sensor de mouse: o arrastar começa depois de o mouse andar a distância mínima. */
export const mouseSensorOptions = {
  activationConstraint: { distance: DRAG_DISTANCE_PX },
};
