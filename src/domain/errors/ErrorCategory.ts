/**
 * A natureza de uma falha, que decide o que a interface faz com ela. Uma categoria nova nasce
 * quando surge um tipo de falha que nenhuma das existentes descreve.
 *
 * - `rule-violation`: a ação foi recusada por uma regra de negócio; é um resultado esperado.
 * - `validation`: o dado informado não serve; a mensagem aparece junto ao campo.
 */
export type ErrorCategory = 'rule-violation' | 'validation';
