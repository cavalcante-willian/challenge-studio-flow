import { matchKind } from '@/domain/match/matchKind';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * O total de cenas da coluna que o servidor contou: uma lista de zero ou um número, porque uma
 * coluna que ainda não recebeu a primeira página não sabe o total, e a tela não inventa um.
 *
 * @param load - o carregamento da coluna
 */
export const totalsOf = (load: ColumnLoad): readonly number[] =>
  matchKind<ColumnLoad, readonly number[]>(load, {
    idle: () => [],
    loading: () => [],
    failure: () => [],
    ready: ({ total }) => [total],
  });
