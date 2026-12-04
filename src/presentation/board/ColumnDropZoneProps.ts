import { type ReactNode } from 'react';

import { type StepId } from '@/domain/step/StepId';

/** As props de um `ColumnDropZone`. */
export interface ColumnDropZoneProps {
  /** A etapa da coluna, que é o alvo da soltura. */
  readonly step: StepId;
  /** O conteúdo da coluna. */
  readonly children: ReactNode;
}
