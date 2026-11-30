import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type Fetcher } from '@/infrastructure/http/contract/Fetcher';
import { type TransportFailure } from '@/infrastructure/http/pipeline/transport/TransportFailure';
import { toTransportFailure } from '@/infrastructure/http/pipeline/transport/toTransportFailure';

/**
 * O único passo que toca a rede. O `fetch` resolve em qualquer status e só rejeita quando não
 * chega ao servidor: a rejeição vira falha de domínio, e a resposta, qualquer que seja o status,
 * segue para ser classificada.
 */
export const send = async (
  fetcher: Fetcher,
  url: string,
  init: RequestInit,
): Promise<Result<Response, TransportFailure>> => {
  try {
    return success<Response, TransportFailure>(await fetcher(url, init));
  } catch (error: unknown) {
    return failure<TransportFailure, Response>(toTransportFailure(error));
  }
};
