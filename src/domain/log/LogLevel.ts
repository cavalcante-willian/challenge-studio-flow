/**
 * A gravidade de um evento de log. O nível é semântica, e não filtro de volume: um detalhe só para
 * quem desenvolve, como um pedido superado, é `debug`; uma recusa de regra é `info` (é a regra
 * funcionando); uma situação em que o mundo mudou é `warn`; e uma falha da conversa com o
 * servidor é `error`.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
