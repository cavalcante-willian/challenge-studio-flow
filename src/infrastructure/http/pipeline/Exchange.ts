import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * O que os passos do pipeline compartilham de uma requisição em andamento: o pedido, onde
 * registrar o que acontece e a hora em que ela começou, para medir a duração. É criado uma vez por
 * requisição e nunca muda.
 */
export interface Exchange {
  readonly log: LogRecorder;
  readonly request: HttpRequest;
  /** A hora de início no relógio monotônico, em milissegundos. */
  readonly startedAt: number;
}
