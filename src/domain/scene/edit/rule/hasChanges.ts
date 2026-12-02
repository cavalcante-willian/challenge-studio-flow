import { type Rule } from '@/domain/rule/Rule';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/** A edição muda algum campo: uma edição vazia não tem o que gravar nem o que carimbar. */
export const hasChanges: Rule<SceneChanges> = (changes) => Object.keys(changes).length > 0;
