import { type InvalidInstant } from '@/domain/errors/validation/InvalidInstant';
import { invalidInstantError } from '@/domain/errors/validation/invalidInstantError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type Instant } from '@/domain/time/instant/Instant';
import { isInstant } from '@/domain/time/instant/rule/isInstant';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `Instant`: confere o formato, a existência do dia e a faixa da hora,
 * e só então marca o texto.
 */
export const parseInstant = (text: string): Result<Instant, InvalidInstant> =>
  mapResult(requireThat(isInstant, invalidInstantError)(text), (valid) =>
    makeBrand<string, 'Instant'>(valid),
  );
