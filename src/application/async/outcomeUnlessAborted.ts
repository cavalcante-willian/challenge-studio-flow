import { type Outcome } from '@/application/async/Outcome';

/**
 * Diz o desfecho de uma operação que acabou de esperar: se o `signal` dela já foi abortado, outra a
 * superou e o valor é descartado; senão, o valor vale.
 */
export const outcomeUnlessAborted = <T>(signal: AbortSignal, value: T): Outcome<T> =>
  signal.aborted ? { kind: 'superseded' } : { kind: 'completed', value };
