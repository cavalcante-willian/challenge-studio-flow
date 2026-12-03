import { type ActionId } from '@/domain/action/ActionId';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';

/**
 * O que um adaptador pede ao cliente: o verbo, a rota relativa à base, a consulta, o corpo, o gesto
 * que causou o pedido e o que um 404 significa nesta rota. O cliente monta a URL, os cabeçalhos e o
 * prazo, e o adaptador nunca toca em `fetch`.
 */
export interface HttpRequest {
  readonly method: 'GET' | 'POST' | 'PATCH';
  /** A rota relativa à base (`/scenes/7`), com cada segmento já codificado. Vai ao log. */
  readonly path: string;
  /** Os parâmetros da consulta. O cliente os codifica, e eles nunca vão ao log. Vazio se não há. */
  readonly query: Readonly<Record<string, string>>;
  /**
   * O corpo, que o cliente serializa como JSON. É um tipo de fronteira, e nunca o do domínio.
   * `undefined` é um pedido sem corpo, e nesse caso o cliente não declara o formato dele.
   */
  readonly body: unknown;
  /** O gesto da pessoa: vai ao servidor como `X-Request-Id` e aos eventos de log. */
  readonly actionId: ActionId;
  /**
   * O cancelamento de quem pediu. O cliente o combina com o prazo, e a requisição aborta pelo que
   * vier primeiro; um pedido cancelado é registrado como cancelado, e não como falha. Ausente, a
   * requisição só tem o prazo.
   */
  readonly signal?: AbortSignal;
  /**
   * A falha de domínio que um 404 vira nesta rota: a rota é quem sabe o que ele significa. Numa
   * rota de recurso, é o recurso que sumiu; numa listagem, que não tem recurso a sumir, é um
   * status inesperado.
   */
  readonly onNotFound: () => HttpFailure;
}
