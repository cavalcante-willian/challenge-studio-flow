import { type ColumnView } from '@/presentation/board/ColumnView';

/** Uma coluna da tela para os testes: a etapa 1, sem cenas e sem pedido; cada campo se troca. */
export const aColumnView = (overrides: Partial<ColumnView> = {}): ColumnView => ({
  step: 1,
  scenes: [],
  load: { kind: 'idle' },
  pendingSceneIds: [],
  ...overrides,
});
