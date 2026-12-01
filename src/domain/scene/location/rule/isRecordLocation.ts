import { allOf } from '@/domain/rule/allOf';
import { RECORD_LOCATION_MAX_LENGTH } from '@/domain/scene/location/RECORD_LOCATION_MAX_LENGTH';
import { hasNoControlCharacters } from '@/domain/text/rule/hasNoControlCharacters';
import { isAtMostLength } from '@/domain/text/rule/isAtMostLength';

/** O texto serve de local de gravação: cabe no limite e não tem caractere de controle. */
export const isRecordLocation = allOf<string>([
  isAtMostLength(RECORD_LOCATION_MAX_LENGTH),
  hasNoControlCharacters,
]);
