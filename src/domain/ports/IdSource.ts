/**
 * Contrato de quem gera identificadores: o domínio não sorteia nada, e quem precisa de um id novo
 * o pede a esta porta. Em produção o adaptador gera um UUID; no teste, uma lista fixa.
 */
export interface IdSource {
  /** Devolve um identificador novo, que não se repete. */
  next(): string;
}
