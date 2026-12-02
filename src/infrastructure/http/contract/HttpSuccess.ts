/**
 * O que o cliente devolve de uma resposta de sucesso: o corpo como `unknown`, que o adaptador
 * valida antes de usar, e a leitura de um cabeçalho. O cabeçalho existe porque há dado que só vem
 * nele: o total de uma lista chega em `X-Total-Count`. Um cabeçalho ausente é `null`.
 */
export interface HttpSuccess {
  readonly body: unknown;
  /** O valor do cabeçalho da resposta, ou `null` se ele não veio. */
  header(name: string): string | null;
}
