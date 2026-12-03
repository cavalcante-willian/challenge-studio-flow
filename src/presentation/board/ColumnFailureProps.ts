/** As props de um `ColumnFailure`. */
export interface ColumnFailureProps {
  /** A mensagem do erro, em português, como ele a trouxe. */
  readonly message: string;
  /** Chamado quando a pessoa pede para tentar de novo. */
  readonly onRetry: () => void;
}
