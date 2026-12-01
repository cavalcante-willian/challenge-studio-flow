import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type SceneDescription } from '@/domain/scene/description/SceneDescription';
import { parseSceneDescription } from '@/domain/scene/description/parseSceneDescription';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';

/** Lê a `description` do JSON como `SceneDescription`: opcional, ou `MalformedResponse`. */
export const descriptionFrom = (value: unknown): Result<SceneDescription, MalformedResponse> =>
  chainResult(optionalTextFrom(value), (text) =>
    mapError(parseSceneDescription(text), malformedResponseError),
  );
