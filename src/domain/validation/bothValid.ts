import { type ValidationError } from '@/domain/errors/validation/ValidationError';
import { type ValidationFailed } from '@/domain/errors/validation/ValidationFailed';
import { validationFailedError } from '@/domain/errors/validation/validationFailedError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

/**
 * Junta duas validações em uma, **sem parar na primeira que falha**: se as duas valem, o resultado
 * traz os dois valores; se uma falha, ou as duas, o erro traz os `fieldErrors` de todas as que
 * falharam. É o que deixa um formulário mostrar todos os campos recusados de uma vez. Juntar o
 * resultado de `bothValid` com outro continua valendo: os erros se somam.
 */
export const bothValid = <A, B>(
  first: Result<A, ValidationError>,
  second: Result<B, ValidationError>,
): Result<readonly [A, B], ValidationFailed> =>
  first.resolve(
    (a) =>
      second.resolve(
        (b) => success<readonly [A, B], ValidationFailed>([a, b]),
        (error) => failure<ValidationFailed, readonly [A, B]>(validationFailedError([error])),
      ),
    (firstError) =>
      second.resolve(
        () => failure<ValidationFailed, readonly [A, B]>(validationFailedError([firstError])),
        (secondError) =>
          failure<ValidationFailed, readonly [A, B]>(
            validationFailedError([firstError, secondError]),
          ),
      ),
  );
