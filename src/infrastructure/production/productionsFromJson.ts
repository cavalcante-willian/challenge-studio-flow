import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { collectResults } from '@/domain/result/collectResults';
import { arrayFrom } from '@/infrastructure/json/arrayFrom';
import { productionFromJson } from '@/infrastructure/production/productionFromJson';

/**
 * A borda de entrada de uma lista: lê o corpo, que chega como `unknown`, como uma lista de
 * `Production`, na mesma ordem. Um corpo que não é uma lista, ou uma lista com um item inválido, é
 * `MalformedResponse`: uma lista com uma produção estragada não é entregue pela metade.
 */
export const productionsFromJson = (
  body: unknown,
): Result<readonly Production[], MalformedResponse> =>
  chainResult(arrayFrom(body), (items) => collectResults(items.map(productionFromJson)));
