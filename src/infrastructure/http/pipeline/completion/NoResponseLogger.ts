import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/** Quem registra o que aconteceu a uma requisição que não obteve resposta, com a duração dela. */
export type NoResponseLogger = (log: LogRecorder, request: HttpRequest, durationMs: number) => void;
