import { type ReactNode } from 'react';

import { type LogRecorder } from '@/domain/log/LogRecorder';

/** As props de um `AppErrorBoundary`. */
export interface AppErrorBoundaryProps {
  /** Para onde vai o registro do erro de renderização. */
  readonly log: LogRecorder;
  /** A árvore que o limite protege. */
  readonly children: ReactNode;
}
