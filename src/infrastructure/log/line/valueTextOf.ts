import { OMITTED_VALUE } from '@/infrastructure/log/line/OMITTED_VALUE';
import { plainValueTypes } from '@/infrastructure/log/line/plainValueTypes';
import { typeNameOf } from '@/infrastructure/log/line/typeNameOf';

/** O valor de um campo como texto, se for simples; objeto, lista e função são retidos. */
export const valueTextOf = (value: unknown): string =>
  plainValueTypes.has(typeNameOf(value)) ? String(value) : OMITTED_VALUE;
