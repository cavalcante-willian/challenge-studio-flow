import { type LogLevel } from '@/domain/log/LogLevel';

/**
 * Contrato de um destino de log: para onde a linha já pronta vai. O destino só decide se a linha
 * passa e onde ela cai; o formato e o mascaramento já foram feitos antes dele.
 */
export interface LogSink {
  /**
   * Entrega a linha ao destino.
   *
   * @param level - a gravidade do evento, para o destino decidir se a linha passa
   * @param line - a linha inteira, em uma só linha de texto e sem segredo
   */
  write(level: LogLevel, line: string): void;
}
