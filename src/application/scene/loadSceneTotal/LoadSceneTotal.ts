import { type TotalCount } from '@/domain/page/TotalCount';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';

/**
 * Conta as cenas de uma produção, em todas as etapas.
 *
 * @remarks
 * Quem conta é o servidor: o caso de uso não traz as cenas. Ler não muda nada, e por isso repetir a
 * busca é seguro, e cancelá-la também. O resultado é registrado quando já é conhecido, uma vez por
 * busca. Se o `signal` já foi abortado quando o resultado chega, um pedido mais novo superou este:
 * o resultado, qualquer que seja, não é registrado como total nem como falha, só como pedido
 * superado, e quem cancelou o descarta.
 *
 * @param productionId - a produção
 * @param signal - o cancelamento de quem pediu, levado até o `fetch`
 * @returns o total, ou falha:
 *   - `NetworkFailure` quando a requisição não chega ao servidor, estoura o prazo ou é cancelada;
 *   - `UnexpectedStatus` quando o servidor responde com um status que o cliente não trata;
 *   - `MalformedResponse` quando a resposta não traz um total válido.
 */
export type LoadSceneTotal = (
  productionId: ProductionId,
  signal: AbortSignal,
) => Promise<Result<TotalCount, SceneGatewayError>>;
