import { type LogLevel } from '@/domain/log/LogLevel';
import { type LogSink } from '@/infrastructure/log/contract/LogSink';

/** Uma linha como o `logSinkFake` a guardou: o nível e o texto, na ordem de chegada. */
export interface WrittenLine {
  readonly level: LogLevel;
  readonly line: string;
}

/**
 * Uma implementação de `LogSink` em memória, só para teste. Guarda o que recebeu, na ordem, para o
 * teste comparar com `toEqual`.
 */
export const logSinkFake = (): LogSink & { readonly written: readonly WrittenLine[] } => {
  const written: WrittenLine[] = [];
  return {
    written,
    write: (level, line) => {
      written.push({ level, line });
    },
  };
};
