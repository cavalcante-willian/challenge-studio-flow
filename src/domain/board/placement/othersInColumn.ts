import { type Column } from '@/domain/board/Column';
import { type Scene } from '@/domain/scene/Scene';

/** As cenas da coluna sem a que está sendo movida, na mesma ordem. */
export const othersInColumn = (column: Column, moving: Scene): readonly Scene[] =>
  column.scenes.filter((scene) => scene.id !== moving.id);
