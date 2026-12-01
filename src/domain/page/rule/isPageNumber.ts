import { isNonNegativeSafeInteger } from '@/domain/number/rule/isNonNegativeSafeInteger';
import { allOf } from '@/domain/rule/allOf';

/** O número serve de página: é um inteiro seguro e começa em 1. */
export const isPageNumber = allOf<number>([isNonNegativeSafeInteger, (value) => value >= 1]);
