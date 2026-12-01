import { type InstantSource } from '@/domain/time/ports/InstantSource';
import { instantOrThrow } from '@/infrastructure/time/instantOrThrow';

/**
 * O adaptador de `InstantSource`: lê o relógio de parede e devolve o instante em UTC. É o único
 * código do projeto que usa `Date`. Serve só para carimbar eventos, e nunca para medir duração, que
 * é do relógio monotônico.
 */
export const systemInstantSource: InstantSource = {
  now: () => instantOrThrow(new Date().toISOString()),
};
