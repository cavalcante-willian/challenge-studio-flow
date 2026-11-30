import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { type Exchange } from '@/infrastructure/http/pipeline/Exchange';
import { elapsedSince } from '@/infrastructure/http/pipeline/completion/elapsedSince';
import { httpRequestFailed } from '@/infrastructure/http/pipeline/completion/httpRequestFailed';

/**
 * Registra `http.request_failed` (`malformed`) quando o corpo da resposta não era JSON, e devolve
 * a leitura como veio: olhar o resultado não o altera.
 */
export const observeBody = <T>(
  exchange: Exchange,
  body: Result<T, MalformedResponse>,
): Result<T, MalformedResponse> => {
  body.resolve(
    () => undefined,
    () =>
      httpRequestFailed(
        exchange.log,
        exchange.request,
        'malformed',
        elapsedSince(exchange.startedAt),
      ),
  );
  return body;
};
