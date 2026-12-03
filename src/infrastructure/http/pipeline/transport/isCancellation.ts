/**
 * O que o `fetch` lançou foi o cancelamento da requisição por quem a pediu (`AbortController`). Um
 * prazo estourado é `TimeoutError`, e nenhuma outra coisa aborta a requisição: um `AbortError` é
 * sempre um cancelamento feito por nós.
 */
export const isCancellation = (error: unknown): boolean =>
  error instanceof Error && error.name === 'AbortError';
