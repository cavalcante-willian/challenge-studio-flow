import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';

/**
 * Encadeia um passo assíncrono que também pode falhar: se o resultado é um sucesso, entrega o
 * valor ao próximo passo e devolve o resultado dele; se é um erro, o erro passa adiante sem chamar
 * o passo. A promessa devolvida nunca rejeita por causa do `Result`: a falha é o valor dela.
 */
export const chainResultAsync = <T, U, E, F>(
  result: Result<T, E>,
  next: (value: T) => Promise<Result<U, F>>,
): Promise<Result<U, E | F>> =>
  result.resolve<Promise<Result<U, E | F>>>(next, (error) =>
    Promise.resolve(failure<E | F, U>(error)),
  );
