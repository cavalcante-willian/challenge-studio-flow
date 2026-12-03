import { type ActionId } from '@/domain/action/ActionId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Contrato de quem grava uma cena nova. O `id` é gerado por quem chama, antes de gravar, porque
 * criar não é idempotente: repetir a gravação sem um id fixo criaria outra cena.
 *
 * Todo adaptador cumpre o mesmo trato: devolve a cena **como o servidor a confirmou**, ou a falha
 * tipada, e nunca lança. O estado da interface só muda depois dessa confirmação.
 */
export interface SceneCreator {
  /**
   * Grava `scene`, que ainda não existe no servidor.
   *
   * @param scene - a cena inteira, com o `id`, a etapa, a posição e os dois carimbos já definidos
   * @param actionId - o gesto que causou a gravação; o adaptador o envia ao servidor como
   *   `X-Request-Id` e o inclui nos eventos da requisição
   * @returns a cena confirmada pelo servidor, ou falha:
   *   - `NetworkFailure` quando a requisição não chega ao servidor ou o prazo estoura;
   *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata,
   *     inclusive a recusa de um `id` que já existe;
   *   - `MalformedResponse` quando a resposta não tem o formato esperado.
   */
  saveNew(scene: Scene, actionId: ActionId): Promise<Result<Scene, SceneGatewayError>>;
}
