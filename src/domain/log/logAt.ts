import { type LogField } from '@/domain/log/LogField';
import { type LogLevel } from '@/domain/log/LogLevel';
import { type LogRecorder } from '@/domain/log/LogRecorder';

/** Registra o evento no nível dado, com os campos como argumentos soltos. */
export const logAt = (
  recorder: LogRecorder,
  level: LogLevel,
  event: string,
  ...fields: readonly LogField[]
): void => recorder.record(level, event, fields);
