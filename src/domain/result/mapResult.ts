import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/** Transforma o valor de um resultado bem-sucedido; um erro passa adiante sem ser tocado. */
export const mapResult = <T, U, E>(
  result: Result<T, E>,
  transform: (value: T) => U,
): Result<U, E> =>
  result.resolve(
    (value) => success<U, E>(transform(value)),
    (error) => failure<E, U>(error),
  );
