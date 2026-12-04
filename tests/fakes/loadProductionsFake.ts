import { type Outcome } from '@/application/async/Outcome';
// editorconfig-checker-disable-next-line
import { type LoadLatestProductions } from '@/application/production/loadProductions/LoadLatestProductions';
import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';

import { aProduction } from '@tests/support/factories/aProduction';

type Reply = Outcome<Result<readonly Production[], ProductionGatewayError>>;

/**
 * Um `LoadLatestProductions` em memória, só para teste. Conta os pedidos que recebeu e responde com
 * `reply`: por padrão, uma produção, concluída.
 */
export const loadProductionsFake = (
  reply: (call: number) => Reply = () => ({
    kind: 'completed',
    value: success<readonly Production[], ProductionGatewayError>([aProduction()]),
  }),
): LoadLatestProductions & { readonly calls: () => number } => {
  let calls = 0;
  const load: LoadLatestProductions = () => {
    calls += 1;
    return Promise.resolve(reply(calls));
  };
  return Object.assign(load, { calls: () => calls });
};
