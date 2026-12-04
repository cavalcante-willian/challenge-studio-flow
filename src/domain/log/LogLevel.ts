/**
 * A gravidade de um evento de log. O nível é semântica, e não filtro de volume: um detalhe só para
 * quem desenvolve, como um pedido superado, é `debug`; uma recusa de regra é `info` (é a regra
 * funcionando); uma situação em que o mundo mudou é `warn`; uma falha da conversa com o servidor é
 * `error`; e o que ninguém previu, que só a última rede registra (um erro de renderização, um erro
 * ou uma promessa rejeitada que ninguém tratou), é `critical`.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical';
