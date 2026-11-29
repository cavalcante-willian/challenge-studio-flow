import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type Rule } from '@/domain/rule/Rule';

/**
 * Transforma uma regra em um passo que devolve a própria entrada quando a regra é atendida, ou o
 * erro que `errorFor` monta a partir dela quando não é. É o único ponto do domínio que olha o
 * resultado de uma regra para decidir entre sucesso e falha.
 */
export const requireThat =
  <A, E>(rule: Rule<A>, errorFor: (input: A) => E) =>
  (input: A): Result<A, E> => {
    if (!rule(input)) return failure<E, A>(errorFor(input));
    return success<A, E>(input);
  };
