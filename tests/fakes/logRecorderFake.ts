import { type LogField } from '@/domain/log/LogField';
import { type LogLevel } from '@/domain/log/LogLevel';
import { type LogRecorder } from '@/domain/log/LogRecorder';

/** Um evento como o `logRecorderFake` o guardou: o nível, o nome e os campos, na ordem. */
export interface RecordedEvent {
  readonly level: LogLevel;
  readonly event: string;
  readonly fields: Readonly<Record<string, unknown>>;
}

/**
 * Uma implementação de `LogRecorder` em memória, só para teste. Guarda os eventos na ordem em
 * que chegaram, com os campos já reunidos por nome, para o teste comparar com `toEqual`.
 */
export const logRecorderFake = (): LogRecorder & { readonly events: readonly RecordedEvent[] } => {
  const events: RecordedEvent[] = [];
  return {
    events,
    record: (level: LogLevel, event: string, fields: readonly LogField[]): void => {
      events.push({
        level,
        event,
        fields: Object.fromEntries(fields.map(({ name, value }) => [name, value])),
      });
    },
  };
};
