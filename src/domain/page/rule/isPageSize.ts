import { MAX_PAGE_SIZE } from '@/domain/page/MAX_PAGE_SIZE';
import { isPageNumber } from '@/domain/page/rule/isPageNumber';
import { allOf } from '@/domain/rule/allOf';

/** O número serve de tamanho de página: um inteiro a partir de 1, até `MAX_PAGE_SIZE`. */
export const isPageSize = allOf<number>([isPageNumber, (value) => value <= MAX_PAGE_SIZE]);
