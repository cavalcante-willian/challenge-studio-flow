import { type InstantSource } from '@/domain/time/ports/InstantSource';
import { type LogSink } from '@/infrastructure/log/contract/LogSink';

/** O que a composição entrega ao registrador: a hora, a sessão e para onde vai a linha. */
export interface SinkLogRecorderConfig {
  readonly instants: InstantSource;
  /** Gerado uma vez, na inicialização, e igual em toda linha da carga da página. */
  readonly sessionId: string;
  readonly sinks: readonly LogSink[];
}
