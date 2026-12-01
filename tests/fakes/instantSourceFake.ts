import { type Instant } from '@/domain/time/instant/Instant';
import { type InstantSource } from '@/domain/time/ports/InstantSource';

/**
 * Uma implementação de `InstantSource` só para teste: devolve os instantes dados, um por chamada e
 * na ordem, e repete o último quando acabam. O teste sabe qual instante cada linha recebe.
 */
export const instantSourceFake = (...instants: readonly [Instant, ...Instant[]]): InstantSource => {
  let calls = 0;
  return {
    now: () => {
      const instant = instants[Math.min(calls, instants.length - 1)] ?? instants[0];
      calls += 1;
      return instant;
    },
  };
};
