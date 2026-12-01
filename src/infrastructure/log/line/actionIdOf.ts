import { type LogField } from '@/domain/log/LogField';
import { NO_ACTION_ID } from '@/infrastructure/log/line/NO_ACTION_ID';
import { isActionIdField } from '@/infrastructure/log/line/isActionIdField';
import { maskedValueOf } from '@/infrastructure/log/line/maskedValueOf';

/** O `actionId` do evento como texto, ou `-` quando o evento não tem um. */
export const actionIdOf = (fields: readonly LogField[]): string =>
  fields.filter(isActionIdField).map(maskedValueOf)[0] ?? NO_ACTION_ID;
