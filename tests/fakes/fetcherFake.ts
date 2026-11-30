import { type Fetcher } from '@/infrastructure/http/contract/Fetcher';

/** Uma chamada que o `fetcherFake` recebeu: a URL e as opções, como o `fetch` as receberia. */
export interface FetchCall {
  readonly url: string;
  readonly init: RequestInit;
}

/**
 * Um `Fetcher` só para teste: guarda as chamadas, na ordem, e responde o que `reply` mandar. Nada
 * sai pela rede. `reply` devolve uma promessa que resolve com uma `Response`, ou que rejeita, para
 * o teste simular a rede que falha.
 */
export const fetcherFake = (
  reply: (call: FetchCall) => Promise<Response>,
): Fetcher & { readonly calls: readonly FetchCall[] } => {
  const calls: FetchCall[] = [];
  const fetcher: Fetcher = (url, init) => {
    const call = { url, init };
    calls.push(call);
    return reply(call);
  };
  return Object.assign(fetcher, { calls });
};
