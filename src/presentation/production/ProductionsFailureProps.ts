/** As props de um `ProductionsFailure`. */
export interface ProductionsFailureProps {
  /** A mensagem do erro, em português, para a pessoa. */
  readonly message: string;
  /** Chamado quando a pessoa pede para buscar de novo. */
  readonly onRetry: () => void;
}
