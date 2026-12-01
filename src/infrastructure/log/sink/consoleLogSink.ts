import { type LogLevel } from '@/domain/log/LogLevel';
import { isAtLeastLevel } from '@/domain/log/isAtLeastLevel';
import { type LogSink } from '@/infrastructure/log/contract/LogSink';
import { consoleWriters } from '@/infrastructure/log/sink/consoleWriters';

/**
 * O destino que escreve no console do navegador, só o que é do nível mínimo para cima: o console
 * da pessoa não recebe o ruído que o desenvolvimento quer ver.
 */
export const consoleLogSink = (minimum: LogLevel): LogSink => ({
  write: (level, line) =>
    [level]
      .filter((candidate) => isAtLeastLevel(candidate, minimum))
      .forEach((passed) => consoleWriters[passed](line)),
});
