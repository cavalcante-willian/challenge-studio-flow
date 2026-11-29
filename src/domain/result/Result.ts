/**
 * O resultado de uma operação que pode falhar: ou um valor, ou um erro tipado. Quem recebe um
 * `Result` não tem como esquecer a falha, porque só consegue chegar ao valor passando por
 * `resolve`, que pede o que fazer nos dois casos.
 *
 * `resolve` é a única operação do contrato. Cada operação derivada (mapear, encadear) é uma
 * função própria escrita em cima dela, e nenhuma variante precisa conhecê-las.
 */
export interface Result<T, E> {
  /** Executa `onSuccess` com o valor ou `onFailure` com o erro, e devolve o que ele devolver. */
  resolve<R>(onSuccess: (value: T) => R, onFailure: (error: E) => R): R;
}
