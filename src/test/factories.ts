import { type Scene } from '@/reducers/scenes';

export const makeScene = (overrides: Partial<Scene> = {}): Scene => ({
  id: '1',
  title: 'A Chegada',
  description: 'João chega à cidade',
  step: 1,
  columnId: 'column-1',
  episode: '1',
  recordDate: '2099-01-01',
  recordLocation: 'Estúdio Central',
  ...overrides,
});
