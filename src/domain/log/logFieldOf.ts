import { type LogField } from '@/domain/log/LogField';

/** Cria um campo de log com o nome e o valor dados. */
export const logFieldOf = (name: string, value: unknown): LogField => ({ name, value });
