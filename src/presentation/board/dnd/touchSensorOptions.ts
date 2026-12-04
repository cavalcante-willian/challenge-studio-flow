import { DRAG_ACTIVATION_DELAY_MS } from '@/presentation/board/dnd/DRAG_ACTIVATION_DELAY_MS';
import { DRAG_TOLERANCE_PX } from '@/presentation/board/dnd/DRAG_TOLERANCE_PX';

/** As opções do sensor de toque: o arrastar só começa depois da espera, dentro da tolerância. */
export const touchSensorOptions = {
  activationConstraint: { delay: DRAG_ACTIVATION_DELAY_MS, tolerance: DRAG_TOLERANCE_PX },
};
