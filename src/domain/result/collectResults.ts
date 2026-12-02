import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { success } from '@/domain/result/success';

/**
 * Junta uma lista de resultados num só: a lista dos valores, na mesma ordem, se todos tiveram
 * sucesso, ou o primeiro erro, se algum falhou. Uma lista vazia é um sucesso com a lista vazia. A
 * lista de entrada nunca é alterada.
 */
export const collectResults = <T, E>(results: readonly Result<T, E>[]): Result<readonly T[], E> =>
  results.reduce<Result<readonly T[], E>>(
    (collected, next) =>
      chainResult(collected, (values) => mapResult(next, (value) => [...values, value])),
    success<readonly T[], E>([]),
  );
