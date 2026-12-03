import { type Board } from '@/domain/board/Board';
import { insertScene } from '@/domain/board/insertScene';
import { removeScene } from '@/domain/board/removeScene';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Acrescenta ao quadro as cenas de uma página que chegou, cada uma na coluna da sua etapa e na
 * ordem dela. Uma cena que o quadro já tinha é trocada pela que chegou, que é a mais nova, e por
 * isso nenhuma aparece duas vezes. O quadro recebido não muda.
 *
 * @param board - o quadro
 * @param scenes - as cenas da página
 * @returns o quadro com as cenas
 */
export const addScenes = (board: Board, scenes: readonly Scene[]): Board =>
  scenes.reduce((current, scene) => insertScene(removeScene(current, scene.id), scene), board);
