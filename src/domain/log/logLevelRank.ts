import { type LogLevel } from '@/domain/log/LogLevel';

/**
 * A gravidade de cada nível como número, da menor para a maior: é o que permite a um destino
 * deixar passar só o que vale a partir de um nível. Escrita como dado: o compilador exige uma
 * entrada por nível.
 */
export const logLevelRank: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  critical: 4,
};
