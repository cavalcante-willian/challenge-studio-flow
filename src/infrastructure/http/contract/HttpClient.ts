import { type Result } from '@/domain/result/Result';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';

/** O contrato do cliente interno: toda conversa com o servidor passa por ele, e nunca lança. */
export interface HttpClient {
  /**
   * Envia a requisição e devolve a resposta de sucesso, com o corpo como `unknown`, ou a falha
   * tipada.
   *
   * @remarks
   * O corpo chega sem tipo: quem o lê o valida antes de usá-lo. Uma falha de rede, um status de
   * erro e um corpo que não é JSON viram falhas aqui, e nenhuma exceção atravessa para dentro.
   *
   * @param request - o pedido, já com o gesto que o causou
   * @returns o corpo e os cabeçalhos da resposta, ou falha:
   *   - o erro que `request.onNotFound` monta, quando o servidor responde 404;
   *   - `NetworkFailure` quando a requisição não chega ou o prazo estoura;
   *   - `UnexpectedStatus` para qualquer outro status de erro;
   *   - `MalformedResponse` quando uma resposta de sucesso não traz JSON.
   */
  request(request: HttpRequest): Promise<Result<HttpSuccess, HttpFailure>>;
}
