import { type TotalCount } from '@/domain/page/TotalCount';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { type SceneTotalView } from '@/presentation/production/SceneTotalView';

/**
 * Traduz o resultado da contagem para o que o cartão mostra. A mensagem do erro não vai ao cartão.
 *
 * @param result - o total, ou a falha
 * @returns `ready` com o total, ou `failure`
 */
export const sceneTotalViewOf = (result: Result<TotalCount, SceneGatewayError>): SceneTotalView =>
  result.resolve<SceneTotalView>(
    (total) => ({ kind: 'ready', total }),
    () => ({ kind: 'failure' }),
  );
