import { type LogField } from '@/domain/log/LogField';
import { type LogLevel } from '@/domain/log/LogLevel';

/**
 * Contrato de quem registra eventos de log: a única operação que um adaptador ou um fake
 * implementa. Todo log do projeto passa por aqui, injetado onde é usado, e nenhum código fora do
 * adaptador conhece o destino nem o formato.
 */
export interface LogRecorder {
  /**
   * Registra um evento.
   *
   * @param level - a gravidade do evento
   * @param event - o nome estável do fato, em minúsculas e no formato `assunto.fato`
   *   (`scene.moved`); é o que se filtra e se conta, e por isso não é uma frase
   * @param fields - os dados do evento, cada um com o seu nome; nunca um corpo de requisição nem
   *   um objeto inteiro, e nunca um valor sensível
   */
  record(level: LogLevel, event: string, fields: readonly LogField[]): void;
}
