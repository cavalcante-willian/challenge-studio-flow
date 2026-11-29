import { type ErrorCategory } from '@/domain/errors/ErrorCategory';

/**
 * O contrato mínimo de todo erro do domínio. Erro é um objeto de dados, e não uma classe que herda
 * de `Error`: ele viaja como valor num `Result` e não depende de `throw`, de pilha de chamadas nem
 * de `instanceof`.
 */
export interface DomainErrorShape {
  readonly category: ErrorCategory;
  /** Nomeia a variante; é o que distingue um erro do outro dentro da categoria. */
  readonly kind: string;
  /** Código estável `SFL-<CATEGORIA>-<ÁREA>-<SEQUENCIAL>`, legível num log ou chamado. */
  readonly code: string;
  /** O texto que a pessoa lê. Nunca carrega dado sensível. */
  readonly message: string;
  /** Os campos a que o erro se refere, com as mensagens de cada um; vazio se não há. */
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
}
