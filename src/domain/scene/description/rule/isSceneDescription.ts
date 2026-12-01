import { allOf } from '@/domain/rule/allOf';
import { DESCRIPTION_MAX_LENGTH } from '@/domain/scene/description/DESCRIPTION_MAX_LENGTH';
import { hasNoControlExceptNewline } from '@/domain/text/rule/hasNoControlExceptNewline';
import { isAtMostLength } from '@/domain/text/rule/isAtMostLength';

/** O texto serve de descrição: cabe no limite e só tem a quebra de linha como controle. */
export const isSceneDescription = allOf<string>([
  isAtMostLength(DESCRIPTION_MAX_LENGTH),
  hasNoControlExceptNewline,
]);
