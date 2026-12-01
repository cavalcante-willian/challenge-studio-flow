import { type Instant } from '@/domain/time/instant/Instant';
import { parseInstant } from '@/domain/time/instant/parseInstant';

/**
 * Marca o texto como `Instant`, ou lança. Só falha com um relógio acima do ano 275760, que
 * `toISOString` escreve com um sinal e seis dígitos de ano: o formato do `Instant` não o aceita, e
 * não há instante a devolver.
 */
export const instantOrThrow = (text: string): Instant =>
  parseInstant(text).resolve(
    (instant) => instant,
    () => {
      throw new Error('O relógio do sistema está fora da faixa que o `Instant` aceita.');
    },
  );
