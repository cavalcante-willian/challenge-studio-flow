import { type Brand } from '@/domain/value/Brand';

/** O número de uma página, a partir de 1: um inteiro positivo. A página 0 não existe. */
export type PageNumber = Brand<number, 'PageNumber'>;
