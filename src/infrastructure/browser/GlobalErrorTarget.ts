/**
 * O que a captura global pede à janela: ouvir o erro que ninguém tratou e a promessa rejeitada que
 * ninguém aguardou. A `window` do navegador serve, e um teste entrega o seu.
 */
export interface GlobalErrorTarget {
  addEventListener(type: 'error', listener: (event: ErrorEvent) => void): void;
  addEventListener(
    type: 'unhandledrejection',
    listener: (event: PromiseRejectionEvent) => void,
  ): void;
}
