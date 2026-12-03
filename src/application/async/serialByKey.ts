import { type SerialRunner } from '@/application/async/SerialRunner';

/**
 * Cria uma fila por chave: **uma tarefa por vez para a mesma chave**, na ordem em que chegaram, e
 * chaves diferentes em paralelo.
 *
 * @remarks
 * Duas escritas da mesma cena, com a primeira lenta e a segunda rápida, terminariam fora de ordem:
 * a antiga chegaria por último e sobrescreveria a nova. Na fila, a segunda só **começa** depois de
 * a primeira terminar. Uma tarefa que falha, ou que rejeita, não trava as seguintes: cada uma
 * começa quando a anterior termina, seja qual for o desfecho dela. O que fazer com a falha é de
 * quem chamou, que a recebe pelo resultado da própria tarefa.
 *
 * O estado (`tails`, a última tarefa de cada chave) mora no fechamento desta fábrica, e quem a
 * chama é o dono dele: a composição cria **uma** instância e a entrega a quem precisa. A fila vale
 * dentro desta aba; duas abas continuam podendo se sobrescrever.
 */
export const serialByKey = (): SerialRunner => {
  const tails = new Map<string, Promise<void>>();
  return (key, task) => {
    const previous = tails.get(key) ?? Promise.resolve();
    const next = previous.then(() => task());
    tails.set(
      key,
      next.then(
        () => undefined,
        () => undefined,
      ),
    );
    return next;
  };
};
