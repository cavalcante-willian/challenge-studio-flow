import { type LogRecorder } from '@/domain/log/LogRecorder';
import { formatLogLine } from '@/infrastructure/log/line/formatLogLine';
import { type SinkLogRecorderConfig } from '@/infrastructure/log/recorder/SinkLogRecorderConfig';
import { deliver } from '@/infrastructure/log/recorder/deliver';

/**
 * O registrador do projeto: o único que conhece os destinos. Acrescenta o instante e o `sessionId`,
 * mascara os campos, monta uma linha e a entrega a todos os destinos. Nenhum formato nem destino é
 * código de quem registra o evento.
 */
export const sinkLogRecorder = ({
  instants,
  sessionId,
  sinks,
}: SinkLogRecorderConfig): LogRecorder => ({
  record: (level, event, fields) => {
    const line = formatLogLine({ at: instants.now(), level, event, fields, sessionId });
    sinks.forEach((sink) => deliver(sink, level, line));
  },
});
