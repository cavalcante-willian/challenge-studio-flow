import { type Fetcher } from '@/infrastructure/http/contract/Fetcher';

/**
 * O `fetch` do navegador, entregue ao cliente HTTP. Chamá-lo por uma função própria evita o
 * "Illegal invocation" que o `fetch` dá quando é chamado como método de outro objeto.
 */
export const browserFetcher: Fetcher = (input, init) => fetch(input, init);
