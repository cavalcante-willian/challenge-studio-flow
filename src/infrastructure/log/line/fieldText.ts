import { type LogField } from '@/domain/log/LogField';
import { maskedValueOf } from '@/infrastructure/log/line/maskedValueOf';

/** O campo como `nome=valor`, com o valor já mascarado. */
export const fieldText = (field: LogField): string => `${field.name}=${maskedValueOf(field)}`;
