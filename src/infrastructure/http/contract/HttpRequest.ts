import { type ActionId } from '@/domain/action/ActionId';
import { type NotFoundError } from '@/domain/errors/notFound/NotFoundError';

/**
 * O que um adaptador pede ao cliente: o verbo, a rota relativa à base, o corpo, o gesto que causou
 * o pedido e o que um 404 significa nesta rota. O cliente monta a URL, os cabeçalhos e o prazo, e
 * o adaptador nunca toca em `fetch`.
 */
export interface HttpRequest {
  readonly method: 'PATCH';
  /** A rota relativa à base (`/scenes/7`), com cada segmento já codificado. */
  readonly path: string;
  /** O corpo, que o cliente serializa como JSON. É um tipo de fronteira, e nunca o do domínio. */
  readonly body: unknown;
  /** O gesto da pessoa: vai ao servidor como `X-Request-Id` e aos eventos de log. */
  readonly actionId: ActionId;
  /** O erro de domínio que um 404 vira nesta rota: a rota é quem sabe de que recurso se trata. */
  readonly onNotFound: () => NotFoundError;
}
