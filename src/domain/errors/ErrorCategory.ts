/**
 * A natureza de uma falha, que decide o que a interface faz com ela. Uma categoria nova nasce
 * quando surge um tipo de falha que nenhuma das existentes descreve.
 *
 * - `not-found`: o recurso pedido não existe mais; a interface informa e recarrega os dados.
 * - `rule-violation`: a ação foi recusada por uma regra de negócio; é um resultado esperado.
 * - `validation`: o dado informado não serve; a mensagem aparece junto ao campo.
 * - `integration`: a conversa com o servidor falhou; a interface informa e permite tentar de novo.
 */
export type ErrorCategory = 'not-found' | 'rule-violation' | 'validation' | 'integration';
