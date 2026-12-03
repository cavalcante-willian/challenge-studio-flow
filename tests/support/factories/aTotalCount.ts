import { type TotalCount } from '@/domain/page/TotalCount';
import { makeBrand } from '@/domain/value/makeBrand';

/** Um total de itens para os testes. */
export const aTotalCount = (value: number): TotalCount => makeBrand<number, 'TotalCount'>(value);
