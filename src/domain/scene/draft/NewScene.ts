import { type Scene } from '@/domain/scene/Scene';

/**
 * A cena ainda não gravada: só o que a pessoa escreve ao criá-la (título, descrição, episódio e
 * local), já como valores do domínio. Não tem `id`, etapa, posição nem carimbos: o id vem de uma
 * porta, o lugar é o fim da primeira coluna, e os carimbos são do sistema.
 */
export type NewScene = Pick<Scene, 'title' | 'description' | 'episode' | 'recordLocation'>;
