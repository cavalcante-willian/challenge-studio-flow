import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { collectResults } from '@/domain/result/collectResults';
import { type Scene } from '@/domain/scene/Scene';
import { arrayFrom } from '@/infrastructure/json/arrayFrom';
import { sceneFromJson } from '@/infrastructure/scene/sceneFromJson';

/**
 * A borda de entrada de uma lista: lê o corpo, que chega como `unknown`, como uma lista de `Scene`,
 * na mesma ordem. Um corpo que não é uma lista, ou uma lista com um item inválido, é
 * `MalformedResponse`: uma página com uma cena estragada não é entregue pela metade.
 */
export const scenesFromJson = (body: unknown): Result<readonly Scene[], MalformedResponse> =>
  chainResult(arrayFrom(body), (items) => collectResults(items.map(sceneFromJson)));
