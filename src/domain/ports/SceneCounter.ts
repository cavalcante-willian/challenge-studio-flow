import { type ActionId } from '@/domain/action/ActionId';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';

/**
 * Contrato de quem conta as cenas de uma produção, em todas as etapas.
 *
 * Todo adaptador cumpre o mesmo trato: devolve o total **como o servidor o contou**, ou a falha
 * tipada, e nunca lança. Quem conta é o servidor: o adaptador não traz as cenas. Ler não muda
 * nada, e por isso repetir a contagem é seguro, e cancelá-la também.
 */
export interface SceneCounter {
  /**
   * Conta as cenas da produção.
   *
   * @param productionId - a produção
   * @param actionId - o gesto que causou a contagem; o adaptador o envia ao servidor como
   *   `X-Request-Id` e o inclui nos eventos da requisição
   * @param signal - o cancelamento de quem pediu: quando é abortado, o adaptador para de esperar a
   *   resposta, e o resultado, qualquer que seja, deve ser descartado por quem cancelou
   * @returns o total, ou falha:
   *   - `NetworkFailure` quando a requisição não chega ao servidor, estoura o prazo ou é
   *     cancelada por `signal`;
   *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
   *   - `MalformedResponse` quando a resposta não traz um total válido.
   */
  count(
    productionId: ProductionId,
    actionId: ActionId,
    signal: AbortSignal,
  ): Promise<Result<TotalCount, SceneGatewayError>>;
}
