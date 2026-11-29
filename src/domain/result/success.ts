import { type Result } from '@/domain/result/Result';

/** O resultado que deu certo e carrega `value`. O tipo do erro fica livre: nunca acontece. */
export const success = <T, E = never>(value: T): Result<T, E> => ({
  resolve: (onSuccess) => onSuccess(value),
});
