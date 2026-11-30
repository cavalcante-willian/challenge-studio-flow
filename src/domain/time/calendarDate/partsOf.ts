import { type DateParts } from '@/domain/time/calendarDate/DateParts';

/** Separa um texto `AAAA-MM-DD` em números. Só vale para texto que já tem esse formato. */
export const partsOf = (text: string): DateParts => ({
  year: Number(text.slice(0, 4)),
  month: Number(text.slice(5, 7)),
  day: Number(text.slice(8, 10)),
});
