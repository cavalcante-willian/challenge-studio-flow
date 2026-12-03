import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';

/**
 * Carrega as produções, na ordem em que o servidor as entrega.
 *
 * @remarks
 * Ler não muda nada: repetir a busca é seguro, e cancelá-la também. O resultado é registrado quando
 * já é conhecido, uma vez por busca, e nunca uma vez por produção. Se o `signal` já foi abortado
 * quando o resultado chega, uma busca mais nova superou esta: o resultado, qualquer que seja, não é
 * registrado como lista nem como falha, só como busca superada, e quem cancelou o descarta.
 *
 * @param signal - o cancelamento de quem pediu, levado até o `fetch`
 * @returns as produções, ou falha:
 *   - `NetworkFailure` quando a requisição não chega ao servidor, estoura o prazo ou é cancelada;
 *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
 *   - `MalformedResponse` quando a resposta não tem o formato esperado.
 */
export type LoadProductions = (
  signal: AbortSignal,
) => Promise<Result<readonly Production[], ProductionGatewayError>>;
