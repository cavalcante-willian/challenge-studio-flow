import { type Environment } from '@/composition/environment/Environment';
import { type EnvironmentSource } from '@/composition/environment/EnvironmentSource';
import { parseApiUrl } from '@/composition/environment/parseApiUrl';
import { parseEnvironmentName } from '@/composition/environment/parseEnvironmentName';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';

/**
 * O único lugar que lê `import.meta.env`. Confere o modo e a URL da API: o que falta ou não serve
 * devolve `InvalidEnvironment`, e a inicialização para ali, em vez de a aplicação chamar uma URL
 * que não existe. O teste passa a fonte por parâmetro.
 */
export const readEnvironment = (
  source: EnvironmentSource = import.meta.env,
): Result<Environment, InvalidEnvironment> =>
  chainResult(parseEnvironmentName(source['MODE']), (name) =>
    mapResult(parseApiUrl(source['VITE_API_URL']), (apiUrl) => ({ name, apiUrl })),
  );
