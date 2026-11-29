import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';

/**
 * Encadeia um passo que também pode falhar: se o resultado é um sucesso, entrega o valor ao
 * próximo passo e devolve o resultado dele; se é um erro, o erro passa adiante sem chamar nada.
 */
export const chainResult = <T, U, E, F>(
  result: Result<T, E>,
  next: (value: T) => Result<U, F>,
): Result<U, E | F> => result.resolve<Result<U, E | F>>(next, (error) => failure<E | F, U>(error));
