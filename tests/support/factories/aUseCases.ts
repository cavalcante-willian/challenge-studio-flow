import { type UseCases } from '@/application/UseCases';

const neverFinishes = (): Promise<never> => new Promise<never>(() => undefined);

/**
 * Os casos de uso para um teste de componente: cada um fica esperando para sempre, a menos que o
 * teste troque o que importa por `overrides`.
 */
export const aUseCases = (overrides: Partial<UseCases> = {}): UseCases => ({
  loadProductions: neverFinishes,
  loadScenes: neverFinishes,
  loadSceneTotal: neverFinishes,
  createScene: neverFinishes,
  moveScene: neverFinishes,
  updateScene: neverFinishes,
  ...overrides,
});
