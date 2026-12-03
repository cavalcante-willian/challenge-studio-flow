import { type Deferred } from '@tests/support/async/deferred';

/**
 * Devolve uma função que, a cada chamada, entrega a promessa controlada seguinte, na ordem em que
 * foram dadas: a primeira chamada recebe a primeira, a segunda recebe a segunda. Serve para o teste
 * dizer qual pedido espera qual promessa, sem tempo nenhum. Uma chamada além das previstas rejeita.
 */
export const inOrder = <T>(...gates: readonly Deferred<T>[]): (() => Promise<T>) => {
  const queue = [...gates];
  return () => {
    const next = queue.shift();
    return next === undefined ? Promise.reject(new Error('pedido não previsto')) : next.promise;
  };
};
