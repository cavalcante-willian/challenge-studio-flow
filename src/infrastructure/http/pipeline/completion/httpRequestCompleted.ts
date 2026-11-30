import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * Registra o evento `http.request_completed`: houve uma resposta, qualquer que seja o status. É
 * `info`, e `error` quando o servidor falhou (5xx); um 4xx de negócio, como o 404, é resultado
 * esperado. Leva o método, o caminho, o status e a duração, e nunca o corpo da requisição nem o da
 * resposta, que no servidor do desafio pode trazer a pilha e caminhos de arquivo.
 */
export const httpRequestCompleted = (
  log: LogRecorder,
  request: HttpRequest,
  status: number,
  durationMs: number,
): void =>
  logAt(
    log,
    status >= 500 ? 'error' : 'info',
    'http.request_completed',
    logFieldOf('actionId', request.actionId),
    logFieldOf('method', request.method),
    logFieldOf('path', request.path),
    logFieldOf('status', status),
    logFieldOf('durationMs', durationMs),
  );
