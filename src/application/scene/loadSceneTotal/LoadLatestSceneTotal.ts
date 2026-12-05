import { type Outcome } from '@/application/async/Outcome';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';

/**
 * Conta as cenas de uma produção, em que **o último pedido da produção vence**.
 *
 * @remarks
 * É o `LoadSceneTotal` com a proteção contra a resposta velha: se a mesma produção é pedida de novo
 * antes de a primeira resposta chegar, a primeira vira `superseded` e é descartada. Produções
 * diferentes não se superam, e por isso a lista de produções pode pedir todos os totais de uma vez.
 *
 * @param productionId - a produção
 * @returns `completed` com o `Result` do `LoadSceneTotal`, ou `superseded` quando um pedido mais
 *   novo da mesma produção o superou
 */
export type LoadLatestSceneTotal = (
  productionId: ProductionId,
) => Promise<Outcome<Result<TotalCount, SceneGatewayError>>>;
