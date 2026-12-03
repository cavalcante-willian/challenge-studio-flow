import { matchKind } from '@/domain/match/matchKind';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';
import { type ReadyColumnLoad } from '@/presentation/board/state/ReadyColumnLoad';

/**
 * Transforma o carregamento só quando a coluna já tem a primeira página. Nas outras variantes não
 * há páginas a contar nem "carregar mais" a mudar, e o carregamento volta como estava.
 *
 * @param load - o carregamento da coluna
 * @param transform - o que fazer com a coluna que já chegou
 */
export const whenReady = (
  load: ColumnLoad,
  transform: (ready: ReadyColumnLoad) => ColumnLoad,
): ColumnLoad =>
  matchKind(load, {
    idle: (variant) => variant,
    loading: (variant) => variant,
    failure: (variant) => variant,
    ready: transform,
  });
