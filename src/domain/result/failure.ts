import { type Result } from '@/domain/result/Result';

/** O resultado que falhou e carrega `error`. O tipo do valor fica livre: nunca existe. */
export const failure = <E, T = never>(error: E): Result<T, E> => ({
  resolve: (_onSuccess, onFailure) => onFailure(error),
});
