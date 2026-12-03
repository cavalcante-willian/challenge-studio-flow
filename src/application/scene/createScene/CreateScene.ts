import { type CreateSceneCommand } from '@/application/scene/createScene/CreateSceneCommand';
import { type CreateSceneError } from '@/application/scene/createScene/CreateSceneError';
import { type Result } from '@/domain/result/Result';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Cria uma cena na primeira etapa, ao fim da primeira coluna, e grava.
 *
 * @remarks
 * Os passos são, nesta ordem: gerar o id pela porta `IdSource`, calcular a posição do fim da
 * coluna, montar a cena com os dois carimbos no instante da porta `InstantSource` e gravar pela
 * porta `SceneCreator`. A cena devolvida é a que o servidor confirmou, e é só a partir dela que o
 * estado da interface deve mudar. O id é do cliente e vai na gravação, para que repetir um pedido
 * perdido seja detectável, e a gravação nunca é repetida sozinha.
 *
 * A posição vale para as cenas que a coluna traz: uma cena que o servidor tem e a coluna ainda não
 * carregou pode ficar depois da nova.
 *
 * @param command - o que a pessoa escreveu e a primeira coluna
 * @returns a cena confirmada, ou falha:
 *   - `InvalidSceneId`, `NoRoomForPosition` ou `InvalidPosition` quando a cena não chega a ser
 *     montada;
 *   - `NetworkFailure`, `UnexpectedStatus` ou `MalformedResponse` quando a conversa com o
 *     servidor falha.
 */
export type CreateScene = (command: CreateSceneCommand) => Promise<Result<Scene, CreateSceneError>>;
