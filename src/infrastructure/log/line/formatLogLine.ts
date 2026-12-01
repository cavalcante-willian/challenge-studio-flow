import { logFieldOf } from '@/domain/log/logFieldOf';
import { type LogLineParts } from '@/infrastructure/log/line/LogLineParts';
import { actionIdOf } from '@/infrastructure/log/line/actionIdOf';
import { fieldText } from '@/infrastructure/log/line/fieldText';
import { isActionIdField } from '@/infrastructure/log/line/isActionIdField';
import { levelLabel } from '@/infrastructure/log/line/levelLabel';
import { singleLine } from '@/infrastructure/log/line/singleLine';

/**
 * Monta a linha: `instante NÍVEL [actionId] evento campo=valor… sessionId=…`. O `actionId` vai
 * entre colchetes, ou `-` quando o evento não tem um, e o `sessionId` fecha a linha. Cada valor já
 * sai mascarado e cabe numa linha só.
 */
export const formatLogLine = ({ at, level, event, fields, sessionId }: LogLineParts): string =>
  [
    at,
    levelLabel(level),
    `[${actionIdOf(fields)}]`,
    singleLine(event),
    ...[
      ...fields.filter((field) => !isActionIdField(field)),
      logFieldOf('sessionId', sessionId),
    ].map(fieldText),
  ].join(' ');
