import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { parseSceneId } from '@/domain/scene/id/parseSceneId';
import { textFrom } from '@/infrastructure/json/textFrom';

/** Lê o `id` do JSON como `SceneId`: texto não vazio, ou `MalformedResponse`. */
export const sceneIdFrom = (value: unknown): Result<SceneId, MalformedResponse> =>
  chainResult(textFrom(value), (text) => mapError(parseSceneId(text), malformedResponseError));
