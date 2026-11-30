import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * Registra o evento `http.request_failed` (`error`): a requisição não deu um resultado utilizável,
 * seja porque a rede falhou, porque o prazo estourou ou porque o corpo da resposta não era JSON.
 * Leva o método, o caminho, o tipo da falha e a duração, e nunca a causa técnica nem o corpo.
 */
export const httpRequestFailed = (
  log: LogRecorder,
  request: HttpRequest,
  failureKind: 'network' | 'timeout' | 'malformed',
  durationMs: number,
): void =>
  logAt(
    log,
    'error',
    'http.request_failed',
    logFieldOf('actionId', request.actionId),
    logFieldOf('method', request.method),
    logFieldOf('path', request.path),
    logFieldOf('failureKind', failureKind),
    logFieldOf('durationMs', durationMs),
  );
