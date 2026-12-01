import { type CalendarDate } from '@/domain/time/calendarDate/CalendarDate';

/**
 * A data de gravação de uma cena, que pode não existir. A ausência não é `undefined` nem texto
 * vazio espalhado pelo código: é um valor que já sabe se comportar (`unscheduledRecordDate`), e por
 * isso quem pergunta se a data passou não precisa antes perguntar se ela existe.
 */
export interface RecordDate {
  /** A data é anterior ao dia dado. Uma cena sem data nunca é anterior a dia nenhum. */
  isBefore(day: CalendarDate): boolean;
  /** A data como texto `AAAA-MM-DD`, ou o texto vazio se a cena não tem data. */
  asText(): string;
}
