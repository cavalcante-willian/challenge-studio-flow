import { type LogRecorder } from '@/domain/log/LogRecorder';
import { errorFieldsOf } from '@/domain/log/errorFieldsOf';
import { logAt } from '@/domain/log/logAt';
import { type GlobalErrorTarget } from '@/infrastructure/browser/GlobalErrorTarget';

/**
 * Instala a última rede do que acontece fora de qualquer `try` e fora da renderização: o erro
 * lançado num tratador de evento ou num temporizador, e a promessa rejeitada que ninguém aguardou.
 * Cada um vira um evento de log, e só isso: nada é tratado, nada é escondido, e o navegador segue
 * como seguiria. É o único ponto de cada canal, e por isso se instala uma vez só, na partida.
 *
 * @param target - a janela, de onde chegam os dois eventos
 * @param log - para onde vai o registro
 */
export const captureGlobalErrors = (target: GlobalErrorTarget, log: LogRecorder): void => {
  target.addEventListener('error', ({ error }) =>
    logAt(log, 'critical', 'app.uncaught_error', ...errorFieldsOf(error)),
  );
  target.addEventListener('unhandledrejection', ({ reason }) =>
    logAt(log, 'critical', 'app.unhandled_rejection', ...errorFieldsOf(reason)),
  );
};
