import { DRAG_ACTIVATION_DELAY_MS } from '@/presentation/board/dnd/DRAG_ACTIVATION_DELAY_MS';
import { DRAG_TOLERANCE_PX } from '@/presentation/board/dnd/DRAG_TOLERANCE_PX';

/** As opções do sensor de ponteiro: o arrastar só começa depois da espera, dentro da tolerância. */
export const pointerSensorOptions = {
  activationConstraint: { delay: DRAG_ACTIVATION_DELAY_MS, tolerance: DRAG_TOLERANCE_PX },
};
