/**
 * Um dado de um evento de log, separado do evento: o nome diz o que o valor é (`sceneId`, e não
 * `id`). É o que permite filtrar, agrupar e mascarar, e por isso a mensagem nunca é uma frase com
 * o valor dentro.
 */
export interface LogField {
  readonly name: string;
  readonly value: unknown;
}
