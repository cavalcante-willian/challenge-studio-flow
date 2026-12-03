import { type Outcome } from '@/application/async/Outcome';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Carrega uma página de cenas de uma coluna, em que **o último pedido da coluna vence**.
 *
 * @remarks
 * É o `LoadScenes` com a proteção contra a resposta velha: se a mesma coluna é pedida de novo antes
 * de a primeira resposta chegar, a primeira vira `superseded` e é descartada, e só a mais nova
 * vale. Colunas diferentes não se superam. `superseded` não é erro: quem chama não mostra nada,
 * não registra falha e não muda o estado.
 *
 * @param query - a coluna, a página e o tamanho
 * @returns `completed` com o `Result` do `LoadScenes`, ou `superseded` quando um pedido mais novo
 *   da mesma coluna o superou
 */
export type LoadLatestScenes = (
  query: ScenePageQuery,
) => Promise<Outcome<Result<ScenePage, SceneGatewayError>>>;
