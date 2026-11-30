/**
 * A hora no relógio monotônico (`performance.now`), em milissegundos desde o início da página. É
 * a única leitura de relógio do cliente, e serve só para medir duração: o relógio de parede pode
 * andar para trás por ajuste do sistema, e a duração sairia negativa ou inflada sem erro algum.
 */
export const monotonicNow = (): number => performance.now();
