import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * O que cada status de erro significa, como dado: o mapeamento é único e não é decidido dentro de
 * cada adaptador. Hoje só o 404 tem significado próprio (a rota diz qual recurso sumiu); todo
 * outro status de erro é um status inesperado.
 */
export const failureByStatus: ReadonlyMap<number, (request: HttpRequest) => HttpFailure> = new Map([
  [404, (request: HttpRequest) => request.onNotFound()],
]);
