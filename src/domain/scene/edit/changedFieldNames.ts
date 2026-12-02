import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/**
 * Os nomes dos campos que a edição muda, em ordem alfabética, e nunca os valores. É o que um evento
 * de log pode dizer de uma edição: o texto do título pode ser sensível, o nome do campo não.
 */
export const changedFieldNames = (changes: SceneChanges): readonly string[] =>
  Object.keys(changes).sort();
