import { type Brand } from '@/domain/value/Brand';

/** Quantos itens cabem numa página: um inteiro de 1 até `MAX_PAGE_SIZE`. */
export type PageSize = Brand<number, 'PageSize'>;
