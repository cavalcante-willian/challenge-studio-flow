import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

/**
 * O cabeçalho que declara o formato do corpo, e só quando há corpo. Um pedido sem corpo (uma
 * leitura) não o envia: declarar um formato que não existe é ruído, e num navegador pode forçar uma
 * consulta extra de permissão.
 */
export const contentTypeHeader = (request: HttpRequest): Record<string, string> =>
  request.body === undefined ? {} : { 'Content-Type': 'application/json' };
