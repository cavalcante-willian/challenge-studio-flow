import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type EpisodeNumber } from '@/domain/scene/episode/EpisodeNumber';
import { parseEpisodeNumber } from '@/domain/scene/episode/parseEpisodeNumber';
import { textFrom } from '@/infrastructure/json/textFrom';

/**
 * Lê o `episode` do JSON como `EpisodeNumber`. O contrato o guarda como texto (`"10"`), e é aqui
 * que ele vira número: um número no JSON, ou um texto que não é inteiro positivo, é
 * `MalformedResponse`.
 */
export const episodeFrom = (value: unknown): Result<EpisodeNumber, MalformedResponse> =>
  chainResult(textFrom(value), (text) =>
    mapError(parseEpisodeNumber(text), malformedResponseError),
  );
