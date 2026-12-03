/** Um sinal de cancelamento que ninguém abortou: o pedido segue valendo. */
export const anActiveSignal = (): AbortSignal => new AbortController().signal;
