import { type ActionId } from '@/domain/action/ActionId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Contrato de quem busca uma página de cenas de uma coluna.
 *
 * Todo adaptador cumpre o mesmo trato: devolve a página **como o servidor a entregou**, já na ordem
 * da coluna, ou a falha tipada, e nunca lança. A paginação é aplicada no servidor: o adaptador
 * nunca busca a lista inteira para cortar na memória. Ler não muda nada, e por isso repetir a busca
 * é seguro, e cancelá-la também.
 */
export interface SceneFetcher {
  /**
   * Busca a página `query.page` da coluna `query.step`.
   *
   * @param query - a coluna, a página e o tamanho, já validados
   * @param actionId - o gesto que causou a busca; o adaptador o envia ao servidor como
   *   `X-Request-Id` e o inclui nos eventos da requisição
   * @param signal - o cancelamento de quem pediu: quando é abortado, o adaptador para de esperar a
   *   resposta, e o resultado, qualquer que seja, deve ser descartado por quem cancelou
   * @returns a página e o total da coluna, ou falha:
   *   - `NetworkFailure` quando a requisição não chega ao servidor, estoura o prazo ou é
   *     cancelada por `signal`;
   *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
   *   - `MalformedResponse` quando a resposta não tem o formato esperado.
   */
  fetchPage(
    query: ScenePageQuery,
    actionId: ActionId,
    signal: AbortSignal,
  ): Promise<Result<ScenePage, SceneGatewayError>>;
}
