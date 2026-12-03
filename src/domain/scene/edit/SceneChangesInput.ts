import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/**
 * O que o formulário de edição entrega: um texto, como a pessoa o digitou, só para os campos que
 * ela mudou. Um campo ausente não foi mudado. É a entrada de `readSceneChanges`.
 */
export type SceneChangesInput = { readonly [Field in keyof SceneChanges]?: string };
