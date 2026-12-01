import { type LogLevel } from '@/domain/log/LogLevel';
import { type LogSink } from '@/infrastructure/log/contract/LogSink';

/**
 * Entrega a linha a um destino, e um destino que falha não derruba o gesto nem impede os outros de
 * receber: registrar é diagnóstico, e a ação da pessoa vale mais do que o seu registro.
 */
export const deliver = (sink: LogSink, level: LogLevel, line: string): void => {
  try {
    sink.write(level, line);
  } catch {
    // não há onde registrar a falha do registro
  }
};
