/** Uma promessa que o teste resolve ou rejeita quando quiser: a ordem de resolução é dele. */
export interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
  readonly reject: (reason: unknown) => void;
}

/**
 * Cria uma promessa controlada à mão. Nenhum tempo escolhido no teste decide a ordem: quem decide
 * é a chamada a `resolve` ou a `reject`.
 */
export const deferred = <T>(): Deferred<T> => {
  const handlers: { resolve: (value: T) => void; reject: (reason: unknown) => void } = {
    resolve: () => undefined,
    reject: () => undefined,
  };
  const promise = new Promise<T>((resolve, reject) => {
    handlers.resolve = resolve;
    handlers.reject = reject;
  });
  return { promise, ...handlers };
};
