import { type RecordDate } from '@/domain/scene/recordDate/RecordDate';

/**
 * A data de gravação de uma cena sem dia marcado. Não está no passado nem no futuro: nunca é
 * anterior a dia nenhum, e o texto dela é vazio.
 */
export const unscheduledRecordDate: RecordDate = {
  isBefore: () => false,
  asText: () => '',
};
