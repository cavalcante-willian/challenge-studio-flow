/**
 * O prazo de cada requisição à API, em milissegundos. É um ponto de partida: o servidor do desafio
 * responde em poucos milissegundos, e dez segundos cobrem uma rede lenta sem deixar a tela esperar
 * para sempre. Será decidido de novo com a medição.
 */
export const HTTP_TIMEOUT_MS = 10_000;
