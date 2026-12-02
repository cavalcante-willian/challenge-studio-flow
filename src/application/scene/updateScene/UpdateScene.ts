import { type UpdateSceneCommand } from '@/application/scene/updateScene/UpdateSceneCommand';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Edita os campos de uma cena e grava.
 *
 * @remarks
 * Os passos são, nesta ordem: aplicar a edição à cena, carimbando a atualização com o instante da
 * porta, e gravar pela porta `SceneSaver`. Uma edição sem nenhum campo não grava nem carimba:
 * devolve a cena como está. A cena devolvida é a que o servidor confirmou, e é só a partir dela
 * que o estado da interface deve mudar.
 *
 * @param command - a cena e o que a pessoa mudou nela
 * @returns a cena confirmada com os campos novos, ou falha:
 *   - `SceneNotFound` quando o servidor diz que a cena não existe mais;
 *   - `NetworkFailure`, `UnexpectedStatus` ou `MalformedResponse` quando a conversa com o
 *     servidor falha.
 */
export type UpdateScene = (
  command: UpdateSceneCommand,
) => Promise<Result<Scene, SceneGatewayError>>;
