import { type Outcome } from '@/application/async/Outcome';
import { outcomeUnlessAborted } from '@/application/async/outcomeUnlessAborted';

/**
 * Faz de `run` uma operação em que **o último pedido vence**, por chave: ao começar um pedido, o
 * anterior da mesma chave é abortado, e o resultado de um pedido superado, quando enfim chega, é
 * descartado como `superseded`. Chaves diferentes não se superam.
 *
 * @remarks
 * Quando dois pedidos de leitura saem um depois do outro, a resposta do primeiro pode chegar por
 * último, e sem proteção a tela mostraria o dado mais velho. Aqui, o pedido que chega por último
 * é o que vale, qualquer que seja a ordem de volta.
 *
 * `run` recebe o `AbortSignal` do pedido, que um adaptador pode levar até o `fetch` para o
 * navegador parar de esperar a resposta velha; o descarte do resultado superado não depende disso.
 * O estado (o último pedido de cada chave) mora no fechamento desta fábrica, e quem a chama é o
 * dono dele: a composição cria **uma** instância. Um pedido que ainda não terminou é superado por
 * outro da mesma chave mesmo que o novo termine antes.
 *
 * @param run - a operação, que recebe o sinal do pedido e os argumentos
 * @param keyOf - a chave de um pedido, por exemplo a coluna; pedidos de chaves diferentes não se
 *   superam
 */
export const latestOnly = <Args extends unknown[], T>(
  run: (signal: AbortSignal, ...args: Args) => Promise<T>,
  keyOf: (...args: Args) => string,
): ((...args: Args) => Promise<Outcome<T>>) => {
  const current = new Map<string, AbortController>();
  return async (...args) => {
    const key = keyOf(...args);
    current.get(key)?.abort();
    const controller = new AbortController();
    current.set(key, controller);
    return outcomeUnlessAborted(controller.signal, await run(controller.signal, ...args));
  };
};
