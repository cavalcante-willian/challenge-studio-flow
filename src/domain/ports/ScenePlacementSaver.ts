import { type ActionId } from '@/domain/action/ActionId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Contrato de quem grava o lugar de uma cena (a etapa e a posição) e o carimbo da atualização, que
 * mover também é, e nada mais: o carimbo de criação nunca é reenviado. Movimento entre etapas e
 * reordenação são a mesma escrita.
 *
 * Todo adaptador cumpre o mesmo trato: devolve a cena **como o servidor a confirmou**, ou a
 * falha tipada, e nunca lança. O estado da interface só muda depois dessa confirmação; uma
 * gravação que falha não pode deixar a tela mostrando um dado que o servidor não tem. A escrita
 * leva os valores absolutos de `step` e `position`, e por isso repeti-la não muda o lugar.
 */
export interface ScenePlacementSaver {
  /**
   * Grava a etapa, a posição e o carimbo da atualização de `scene`.
   *
   * @param scene - a cena já no lugar novo e já carimbada, validada por `placeScene`
   * @param actionId - o gesto que causou a gravação; o adaptador o envia ao servidor como
   *   `X-Request-Id` e o inclui nos eventos da requisição
   * @returns a cena confirmada pelo servidor, ou falha:
   *   - `SceneNotFound` quando a cena não existe mais;
   *   - `NetworkFailure` quando a requisição não chega ao servidor;
   *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
   *   - `MalformedResponse` quando a resposta não tem o formato esperado.
   */
  savePlacement(scene: Scene, actionId: ActionId): Promise<Result<Scene, SceneGatewayError>>;
}
