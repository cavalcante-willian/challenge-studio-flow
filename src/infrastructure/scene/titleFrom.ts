import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type SceneTitle } from '@/domain/scene/title/SceneTitle';
import { parseSceneTitle } from '@/domain/scene/title/parseSceneTitle';
import { textFrom } from '@/infrastructure/json/textFrom';

/** Lê o `title` do JSON como `SceneTitle`: texto válido, ou `MalformedResponse`. */
export const titleFrom = (value: unknown): Result<SceneTitle, MalformedResponse> =>
  chainResult(textFrom(value), (text) => mapError(parseSceneTitle(text), malformedResponseError));
