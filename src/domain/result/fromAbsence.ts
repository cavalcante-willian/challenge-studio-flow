import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/**
 * Converte uma consulta que pode não achar nada (`Map.get`, `find`) em `Result`: o valor, ou o erro
 * que `errorFor` monta. É o único ponto do projeto em que `undefined` é inspecionado; quem recebe
 * o `Result` nunca vê a ausência.
 */
export const fromAbsence = <T, E>(value: T | undefined, errorFor: () => E): Result<T, E> => {
  if (value === undefined) return failure<E, T>(errorFor());
  return success<T, E>(value);
};
