import { type NewScene } from '@/domain/scene/draft/NewScene';

/**
 * O que o formulário de criação entrega: um texto para cada campo de `NewScene`, como a pessoa o
 * digitou. É a entrada de `readNewScene`, que o lê e o valida antes de qualquer caso de uso.
 */
export type NewSceneInput = { readonly [Field in keyof NewScene]: string };
