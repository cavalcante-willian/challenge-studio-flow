import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type RecordLocation } from '@/domain/scene/location/RecordLocation';
import { parseRecordLocation } from '@/domain/scene/location/parseRecordLocation';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';

/** Lê o `recordLocation` do JSON como `RecordLocation`: opcional, ou `MalformedResponse`. */
export const recordLocationFrom = (value: unknown): Result<RecordLocation, MalformedResponse> =>
  chainResult(optionalTextFrom(value), (text) =>
    mapError(parseRecordLocation(text), malformedResponseError),
  );
