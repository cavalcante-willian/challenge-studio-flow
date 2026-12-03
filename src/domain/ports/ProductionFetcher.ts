import { type ActionId } from '@/domain/action/ActionId';
import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';

/**
 * Contrato de quem busca as produções.
 *
 * Todo adaptador cumpre o mesmo trato: devolve as produções **como o servidor as entregou**, na
 * ordem dele, ou a falha tipada, e nunca lança. Ler não muda nada, e por isso repetir a busca, e
 * cancelá-la, é seguro.
 */
export interface ProductionFetcher {
  /**
   * Busca todas as produções.
   *
   * @param actionId - o gesto que causou a busca; o adaptador o envia ao servidor como
   *   `X-Request-Id` e o inclui nos eventos da requisição
   * @param signal - o cancelamento de quem pediu: quando é abortado, o adaptador para de esperar a
   *   resposta, e o resultado, qualquer que seja, deve ser descartado por quem cancelou
   * @returns as produções, ou falha:
   *   - `NetworkFailure` quando a requisição não chega ao servidor, estoura o prazo ou é
   *     cancelada por `signal`;
   *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
   *   - `MalformedResponse` quando a resposta não tem o formato esperado.
   */
  fetchAll(
    actionId: ActionId,
    signal: AbortSignal,
  ): Promise<Result<readonly Production[], ProductionGatewayError>>;
}
