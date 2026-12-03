import { type Outcome } from '@/application/async/Outcome';
import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';

/**
 * Carrega as produções, em que **a última busca vence**.
 *
 * @remarks
 * É o `LoadProductions` com a proteção contra a resposta velha: se as produções são pedidas de novo
 * antes de a primeira resposta chegar, a primeira vira `superseded` e é descartada, e só a mais
 * nova vale. `superseded` não é erro: quem chama não mostra nada, não registra falha e não muda o
 * estado.
 *
 * @returns `completed` com o `Result` do `LoadProductions`, ou `superseded` quando uma busca mais
 *   nova o superou
 */
export type LoadLatestProductions = () => Promise<
  Outcome<Result<readonly Production[], ProductionGatewayError>>
>;
