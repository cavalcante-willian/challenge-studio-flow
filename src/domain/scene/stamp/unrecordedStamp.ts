import { type Stamp } from '@/domain/scene/stamp/Stamp';

/**
 * O carimbo de uma cena que nunca foi carimbada, como as dos dados de partida. Não inventa uma data
 * de criação: o texto dele é vazio.
 */
export const unrecordedStamp: Stamp = {
  asText: () => '',
};
