import { allOf } from '@/domain/rule/allOf';
import { isNonBlankText } from '@/domain/scene/id/rule/isNonBlankText';
import { SCENE_TITLE_MAX_LENGTH } from '@/domain/scene/title/SCENE_TITLE_MAX_LENGTH';
import { hasNoControlCharacters } from '@/domain/text/rule/hasNoControlCharacters';
import { isAtMostLength } from '@/domain/text/rule/isAtMostLength';

/** O texto serve de título: não é vazio, cabe no limite e não tem caractere de controle. */
export const isSceneTitle = allOf<string>([
  isNonBlankText,
  isAtMostLength(SCENE_TITLE_MAX_LENGTH),
  hasNoControlCharacters,
]);
