import { type Scene } from '@/domain/scene/Scene';

/**
 * O que uma edição muda numa cena: só os campos que a pessoa edita (título, descrição, episódio e
 * local), e só os que ela de fato mudou. Um campo ausente não é tocado, e `undefined` não é um
 * valor: com `exactOptionalPropertyTypes` ligado o compilador recusa um campo presente e vazio.
 * Não há `id`, `step`, `position` nem carimbos: o lugar muda por `moveScene`, e os carimbos são do
 * sistema.
 */
export type SceneChanges = Partial<
  Pick<Scene, 'title' | 'description' | 'episode' | 'recordLocation'>
>;
