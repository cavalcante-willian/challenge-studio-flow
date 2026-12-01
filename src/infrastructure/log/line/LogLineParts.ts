import { type LogField } from '@/domain/log/LogField';
import { type LogLevel } from '@/domain/log/LogLevel';
import { type Instant } from '@/domain/time/instant/Instant';

/** O que se sabe de um evento no momento de montar a linha. */
export interface LogLineParts {
  readonly at: Instant;
  readonly level: LogLevel;
  readonly event: string;
  readonly fields: readonly LogField[];
  /** Identifica a carga da página; vai a toda linha, e ninguém precisa passá-lo no evento. */
  readonly sessionId: string;
}
