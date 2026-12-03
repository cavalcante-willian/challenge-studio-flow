import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * Registra o evento `http.request_superseded` (`debug`): quem pediu cancelou a requisição, porque
 * um pedido mais novo a superou. Não é falha, e por isso não é `error`; é um detalhe para quem
 * desenvolve, que a produção nunca recebe. Leva o gesto, o método, o caminho e a duração, e nunca
 * a causa técnica.
 */
export const requestSuperseded = (
  log: LogRecorder,
  request: HttpRequest,
  durationMs: number,
): void =>
  logAt(
    log,
    'debug',
    'http.request_superseded',
    logFieldOf('actionId', request.actionId),
    logFieldOf('method', request.method),
    logFieldOf('path', request.path),
    logFieldOf('durationMs', durationMs),
  );
