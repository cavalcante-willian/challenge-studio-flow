import { type LogLevel } from '@/domain/log/LogLevel';
import { LEVEL_WIDTH } from '@/infrastructure/log/line/LEVEL_WIDTH';

/** O nível em maiúsculas e completado com espaços, para o resto da linha alinhar. */
export const levelLabel = (level: LogLevel): string => level.toUpperCase().padEnd(LEVEL_WIDTH);
