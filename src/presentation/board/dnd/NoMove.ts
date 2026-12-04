/**
 * O que `moveIntentOf` devolve quando soltar não é um movimento: a cena ou o alvo não existem, a
 * cena foi solta sobre ela mesma, o movimento não é permitido ou não há lugar para ela. Não é uma
 * falha do sistema, e a cena simplesmente volta ao lugar.
 */
export interface NoMove {
  readonly kind: 'no-move';
}
