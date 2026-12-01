import { type Brand } from '@/domain/value/Brand';

/** O número do episódio de uma cena: um inteiro positivo. O servidor o guarda como texto. */
export type EpisodeNumber = Brand<number, 'EpisodeNumber'>;
