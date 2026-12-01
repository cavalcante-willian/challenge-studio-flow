import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Carrega uma página de cenas de uma coluna, na ordem dela, com o total da coluna.
 *
 * @remarks
 * Cada coluna pede a sua página, e a paginação é do servidor. Ler não muda nada: repetir a busca é
 * seguro, e quem a repete (recarregar a coluna) obtém o estado atual. O resultado é registrado
 * quando já é conhecido, uma vez por busca, e nunca uma vez por cena.
 *
 * @param query - a coluna, a página e o tamanho
 * @returns a página e o total, ou falha:
 *   - `NetworkFailure` quando a requisição não chega ao servidor;
 *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
 *   - `MalformedResponse` quando a resposta não tem o formato esperado.
 */
export type LoadScenes = (query: ScenePageQuery) => Promise<Result<ScenePage, SceneGatewayError>>;
