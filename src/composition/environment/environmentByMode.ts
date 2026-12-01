import { type EnvironmentName } from '@/composition/environment/EnvironmentName';

/** Os ambientes que a aplicação conhece, pelo texto do modo do Vite. */
export const environmentByMode: ReadonlyMap<string, EnvironmentName> = new Map([
  ['development', 'development'],
  ['production', 'production'],
  ['test', 'test'],
]);
