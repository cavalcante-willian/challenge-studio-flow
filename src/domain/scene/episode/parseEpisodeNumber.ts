import { type InvalidEpisodeNumber } from '@/domain/errors/validation/InvalidEpisodeNumber';
import { invalidEpisodeNumberError } from '@/domain/errors/validation/invalidEpisodeNumberError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type EpisodeNumber } from '@/domain/scene/episode/EpisodeNumber';
import { isPositiveIntegerText } from '@/domain/scene/episode/rule/isPositiveIntegerText';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `EpisodeNumber`. O servidor guarda o episódio como texto (`"1"`), e é
 * aqui que ele vira número, uma vez: tira os espaços das pontas, confere que é um inteiro positivo
 * e só então o converte.
 */
export const parseEpisodeNumber = (text: string): Result<EpisodeNumber, InvalidEpisodeNumber> =>
  mapResult(requireThat(isPositiveIntegerText, invalidEpisodeNumberError)(text.trim()), (valid) =>
    makeBrand<number, 'EpisodeNumber'>(Number(valid)),
  );
