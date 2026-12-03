import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Carrega uma página de cenas de uma coluna, na ordem dela, com o total da coluna.
 *
 * @remarks
 * Cada coluna pede a sua página, e a paginação é do servidor. Ler não muda nada: repetir a busca é
 * seguro, e cancelá-la também. O resultado é registrado quando já é conhecido, uma vez por busca, e
 * nunca uma vez por cena. Se o `signal` já foi abortado quando o resultado chega, um pedido mais
 * novo superou este: o resultado, qualquer que seja, não é registrado como página nem como falha,
 * só como pedido superado, e quem cancelou o descarta.
 *
 * @param query - a coluna, a página e o tamanho
 * @param signal - o cancelamento de quem pediu, levado até o `fetch`
 * @returns a página e o total, ou falha:
 *   - `NetworkFailure` quando a requisição não chega ao servidor, estoura o prazo ou é cancelada;
 *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
 *   - `MalformedResponse` quando a resposta não tem o formato esperado.
 */
export type LoadScenes = (
  query: ScenePageQuery,
  signal: AbortSignal,
) => Promise<Result<ScenePage, SceneGatewayError>>;
