/**
 * O vão onde uma cena será solta: as posições (inclusive) entre as quais ela vai ficar. O limite
 * de cima pode ser virtual, quando a cena vai para o fim da coluna.
 */
export interface PositionGap {
  readonly lower: number;
  readonly upper: number;
}
