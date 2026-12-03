/** Um sinal de cancelamento já abortado: um pedido mais novo superou o pedido que o carrega. */
export const anAbortedSignal = (): AbortSignal => AbortSignal.abort();
