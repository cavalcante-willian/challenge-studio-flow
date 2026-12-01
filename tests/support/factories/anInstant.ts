import { type Instant } from '@/domain/time/instant/Instant';
import { makeBrand } from '@/domain/value/makeBrand';

/** Um instante para os testes; o texto precisa já estar no formato `AAAA-MM-DDTHH:mm:ss.sssZ`. */
export const anInstant = (text: string): Instant => makeBrand<string, 'Instant'>(text);
