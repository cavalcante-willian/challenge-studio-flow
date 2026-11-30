import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type Exchange } from '@/infrastructure/http/pipeline/Exchange';

import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

/** Uma requisição em andamento para os testes: começou na hora 100 do relógio monotônico. */
export const anExchange = (log: LogRecorder, overrides: Partial<Exchange> = {}): Exchange => ({
  log,
  request: anHttpRequest(),
  startedAt: 100,
  ...overrides,
});
