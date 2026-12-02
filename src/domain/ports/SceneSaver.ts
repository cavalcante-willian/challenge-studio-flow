import { type ActionId } from '@/domain/action/ActionId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/**
 * Contrato de quem grava a edição dos campos de uma cena: os campos que a pessoa mudou e o carimbo
 * da atualização, que editar também é, e nada mais. O lugar da cena e o carimbo de criação nunca
 * são reenviados.
 *
 * Todo adaptador cumpre o mesmo trato: devolve a cena **como o servidor a confirmou**, ou a falha
 * tipada, e nunca lança. O estado da interface só muda depois dessa confirmação; uma gravação que
 * falha não pode deixar a tela mostrando um dado que o servidor não tem.
 */
export interface SceneSaver {
  /**
   * Grava a edição de `edited`.
   *
   * @param edited - a cena já com os campos novos e já carimbada, vinda de `editScene`
   * @param changes - os campos que a edição muda, que é tudo o que o adaptador envia além do
   *   carimbo
   * @param actionId - o gesto que causou a gravação; o adaptador o envia ao servidor como
   *   `X-Request-Id` e o inclui nos eventos da requisição
   * @returns a cena confirmada pelo servidor, ou falha:
   *   - `SceneNotFound` quando a cena não existe mais;
   *   - `NetworkFailure` quando a requisição não chega ao servidor;
   *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
   *   - `MalformedResponse` quando a resposta não tem o formato esperado.
   */
  saveEdit(
    edited: Scene,
    changes: SceneChanges,
    actionId: ActionId,
  ): Promise<Result<Scene, SceneGatewayError>>;
}
