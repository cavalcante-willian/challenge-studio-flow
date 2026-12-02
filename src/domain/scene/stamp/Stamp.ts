/**
 * O carimbo de tempo de uma cena (a criação, a última atualização), que pode não existir: as cenas
 * dos dados de partida não foram carimbadas. A ausência não é `undefined` nem uma data inventada: é
 * um valor que já sabe se comportar (`unrecordedStamp`). O carimbo é do sistema, e nunca de quem
 * edita: nenhum formulário o carrega.
 */
export interface Stamp {
  /** O instante em texto `AAAA-MM-DDTHH:mm:ss.sssZ`, ou o texto vazio se nunca foi carimbado. */
  asText(): string;
}
