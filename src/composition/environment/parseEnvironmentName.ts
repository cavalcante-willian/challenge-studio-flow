import { type EnvironmentName } from '@/composition/environment/EnvironmentName';
import { environmentByMode } from '@/composition/environment/environmentByMode';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';
import { type Result } from '@/domain/result/Result';
import { fromAbsence } from '@/domain/result/fromAbsence';

/** Lê o modo do Vite (`MODE`): um dos ambientes conhecidos, ou `InvalidEnvironment`. */
export const parseEnvironmentName = (mode: unknown): Result<EnvironmentName, InvalidEnvironment> =>
  fromAbsence(environmentByMode.get(String(mode)), () => invalidEnvironmentError('MODE'));
