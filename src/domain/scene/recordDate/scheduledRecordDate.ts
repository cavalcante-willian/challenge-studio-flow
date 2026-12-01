import { type RecordDate } from '@/domain/scene/recordDate/RecordDate';
import { type CalendarDate } from '@/domain/time/calendarDate/CalendarDate';

/**
 * A data de gravação de uma cena que tem dia marcado. Compara como texto: com o formato fixo de
 * `CalendarDate`, a ordem alfabética é a cronológica.
 */
export const scheduledRecordDate = (date: CalendarDate): RecordDate => ({
  isBefore: (day) => date < day,
  asText: () => date,
});
