import { type ColumnView } from '@/presentation/board/ColumnView';

/**
 * Uma coluna da tela para os testes: a etapa 1, chamada `Roteirizado`, sem cenas e sem pedido; cada
 * campo se troca.
 */
export const aColumnView = (overrides: Partial<ColumnView> = {}): ColumnView => ({
  step: 1,
  label: 'Roteirizado',
  scenes: [],
  load: { kind: 'idle' },
  pendingSceneIds: [],
  ...overrides,
});
