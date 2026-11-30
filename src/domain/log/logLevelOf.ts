import { type ErrorCategory } from '@/domain/errors/ErrorCategory';
import { type LogLevel } from '@/domain/log/LogLevel';

/**
 * O nível com que cada categoria de erro é registrada, escrito como dado: o nível sai da
 * categoria, e não é escolhido caso a caso. Uma recusa de regra ou de validação é resultado
 * esperado (`info`), um recurso que sumiu mostra que o mundo mudou (`warn`), e uma falha da
 * conversa com o servidor afeta a operação (`error`). O compilador exige uma entrada por categoria.
 */
export const logLevelOf: Record<ErrorCategory, LogLevel> = {
  'not-found': 'warn',
  'rule-violation': 'info',
  validation: 'info',
  integration: 'error',
};
