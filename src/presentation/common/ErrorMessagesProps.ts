/** As props de `ErrorMessages`. */
export interface ErrorMessagesProps {
  /** Um identificador por mensagem, na mesma ordem: o campo a liga por `aria-describedby`. */
  readonly ids: readonly string[];
  /** As mensagens, em português, como o erro as trouxe. Lista vazia mostra nada. */
  readonly messages: readonly string[];
}
