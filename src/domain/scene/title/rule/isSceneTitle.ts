import { allOf } from '@/domain/rule/allOf';
import { SCENE_TITLE_MAX_LENGTH } from '@/domain/scene/title/SCENE_TITLE_MAX_LENGTH';
import { hasNoControlCharacters } from '@/domain/text/rule/hasNoControlCharacters';
import { isAtMostLength } from '@/domain/text/rule/isAtMostLength';
import { isNonBlankText } from '@/domain/text/rule/isNonBlankText';

/** O texto serve de título: não é vazio, cabe no limite e não tem caractere de controle. */
export const isSceneTitle = allOf<string>([
  isNonBlankText,
  isAtMostLength(SCENE_TITLE_MAX_LENGTH),
  hasNoControlCharacters,
]);
