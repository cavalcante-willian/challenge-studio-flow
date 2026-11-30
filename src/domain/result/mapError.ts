import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/** Transforma o erro de um resultado que falhou; um sucesso passa adiante sem ser tocado. */
export const mapError = <T, E, F>(result: Result<T, E>, transform: (error: E) => F): Result<T, F> =>
  result.resolve(
    (value) => success<T, F>(value),
    (error) => failure<F, T>(transform(error)),
  );
