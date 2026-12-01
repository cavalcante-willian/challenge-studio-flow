import { type LogField } from '@/domain/log/LogField';

/** O campo é o `actionId` do gesto, que a linha mostra entre colchetes e não como `nome=valor`. */
export const isActionIdField = (field: LogField): boolean => field.name === 'actionId';
