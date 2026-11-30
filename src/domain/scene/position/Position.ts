import { type Brand } from '@/domain/value/Brand';

/**
 * O lugar de uma cena na ordem da sua coluna: um inteiro não negativo que só serve para comparar.
 * Não é índice: as posições têm espaçamento, para que soltar uma cena entre duas vizinhas grave
 * uma posição só (o ponto médio), sem mexer nas demais.
 */
export type Position = Brand<number, 'Position'>;
