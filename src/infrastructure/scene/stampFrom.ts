import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type Stamp } from '@/domain/scene/stamp/Stamp';
import { parseStamp } from '@/domain/scene/stamp/parseStamp';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';

/**
 * Lê um carimbo de tempo do JSON. Ausente, `null` e texto vazio são a cena nunca carimbada, como as
 * dos dados de partida; um texto que não é um instante, ou outro tipo, é `MalformedResponse`.
 */
export const stampFrom = (value: unknown): Result<Stamp, MalformedResponse> =>
  chainResult(optionalTextFrom(value), (text) =>
    mapError(parseStamp(text), malformedResponseError),
  );
