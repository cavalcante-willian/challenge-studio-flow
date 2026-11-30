import { type Scene } from '@/domain/scene/Scene';

/**
 * A ordem de uma coluna: pela posição e, em empate, pelo id. É a mesma que o servidor devolve
 * (`position,id`), e não depende do idioma de quem compara.
 */
export const compareScenes = (a: Scene, b: Scene): number =>
  a.position - b.position || Number(a.id > b.id) - Number(a.id < b.id);
