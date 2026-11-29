import { type Result } from '@/domain/result/Result';

/** Abre um `Result` em `{ value }` ou `{ error }`, para o teste comparar com `toEqual`. */
export const outcomeOf = <T, E>(result: Result<T, E>): { value: T } | { error: E } =>
  result.resolve<{ value: T } | { error: E }>(
    (value) => ({ value }),
    (error) => ({ error }),
  );
