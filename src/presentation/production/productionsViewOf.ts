import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';
import { type ProductionsView } from '@/presentation/production/ProductionsView';

/**
 * O que a busca de produções devolveu, como a tela o mostra.
 *
 * @param result - as produções, ou o erro da busca
 * @returns `ready` com as produções, ou `failure` com a mensagem do erro
 */
export const productionsViewOf = (
  result: Result<readonly Production[], ProductionGatewayError>,
): ProductionsView =>
  result.resolve<ProductionsView>(
    (productions) => ({ kind: 'ready', productions }),
    ({ message }) => ({ kind: 'failure', message }),
  );
