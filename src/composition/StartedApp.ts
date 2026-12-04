import { type UseCases } from '@/application/UseCases';
import { type LogRecorder } from '@/domain/log/LogRecorder';

/**
 * O que a partida entrega à interface: os casos de uso prontos e o registrador de log, que só a
 * última rede da interface (o limite de erro de renderização) usa diretamente.
 */
export interface StartedApp {
  readonly useCases: UseCases;
  readonly log: LogRecorder;
}
