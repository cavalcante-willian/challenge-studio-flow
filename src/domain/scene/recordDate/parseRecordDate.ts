import { type InvalidCalendarDate } from '@/domain/errors/validation/InvalidCalendarDate';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { success } from '@/domain/result/success';
import { type RecordDate } from '@/domain/scene/recordDate/RecordDate';
import { scheduledRecordDate } from '@/domain/scene/recordDate/scheduledRecordDate';
import { unscheduledRecordDate } from '@/domain/scene/recordDate/unscheduledRecordDate';
import { parseCalendarDate } from '@/domain/time/calendarDate/parseCalendarDate';

/**
 * Lê a data de gravação: o texto vazio é a cena sem data, e qualquer outro texto precisa ser uma
 * data de calendário (`AAAA-MM-DD`, com dia que existe). Tira os espaços das pontas uma vez.
 */
export const parseRecordDate = (text: string): Result<RecordDate, InvalidCalendarDate> => {
  const trimmed = text.trim();
  if (trimmed === '') return success<RecordDate, InvalidCalendarDate>(unscheduledRecordDate);
  return mapResult(parseCalendarDate(trimmed), scheduledRecordDate);
};
