import { type LogLevel } from '@/domain/log/LogLevel';

/**
 * O método do `console` de cada nível. O navegador separa `debug`, `info`, `warn` e `error`, e é
 * nele que a pessoa que depura filtra. O navegador não tem nível mais grave que `error`, e por isso
 * `critical` sai também em `console.error`: o que o distingue é o nível escrito na linha. Cada
 * entrada chama o `console` na hora de escrever, e não guarda o método, para quem o substitui (um
 * teste) continuar sendo obedecido. É o único arquivo do projeto que usa o `console`.
 */
export const consoleWriters: Record<LogLevel, (line: string) => void> = {
  debug: (line) => console.debug(line),
  info: (line) => console.info(line),
  warn: (line) => console.warn(line),
  error: (line) => console.error(line),
  critical: (line) => console.error(line),
};
