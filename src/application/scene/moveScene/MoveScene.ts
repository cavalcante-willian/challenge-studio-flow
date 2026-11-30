import { type MoveSceneCommand } from '@/application/scene/moveScene/MoveSceneCommand';
import { type MoveSceneError } from '@/application/scene/moveScene/MoveSceneError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Move uma cena para onde foi solta, seja outra etapa, seja outro lugar da mesma coluna, e grava.
 *
 * @remarks
 * Os passos são, nesta ordem: calcular o lugar pelo alvo da soltura, conferir com `placeScene`
 * que o fluxo permite e gravar pela porta. O primeiro que falha encerra a operação, e nada é
 * gravado depois dele. A cena devolvida é a que o servidor confirmou, e é só a partir dela que o
 * estado da interface deve mudar.
 *
 * @param command - a cena e o alvo da soltura
 * @returns a cena confirmada no lugar novo, ou falha:
 *   - `InvalidTransition` quando a etapa de destino não é a atual nem a seguinte;
 *   - `NoRoomForPosition` quando não cabe uma posição entre as vizinhas do encaixe;
 *   - `InvalidPosition` quando a posição calculada não é válida;
 *   - `SceneNotFound` quando o servidor diz que a cena não existe mais;
 *   - `NetworkFailure`, `UnexpectedStatus` ou `MalformedResponse` quando a conversa com o
 *     servidor falha.
 */
export type MoveScene = (command: MoveSceneCommand) => Promise<Result<Scene, MoveSceneError>>;
