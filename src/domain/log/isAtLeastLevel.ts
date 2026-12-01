import { type LogLevel } from '@/domain/log/LogLevel';
import { logLevelRank } from '@/domain/log/logLevelRank';

/** O nível é tão grave quanto o mínimo, ou mais. */
export const isAtLeastLevel = (level: LogLevel, minimum: LogLevel): boolean =>
  logLevelRank[level] >= logLevelRank[minimum];
