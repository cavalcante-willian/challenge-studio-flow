import { type PageNumber } from '@/domain/page/PageNumber';
import { type PageSize } from '@/domain/page/PageSize';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type StepId } from '@/domain/step/StepId';

/**
 * O que se pede ao servidor para listar as cenas: uma página de uma coluna de uma produção. Cada
 * coluna pede a sua
 * página, e a ordem é a da posição na coluna (desempate pelo id), que o servidor aplica: a lista
 * nunca é buscada inteira nem cortada na memória.
 */
export interface ScenePageQuery {
  readonly productionId: ProductionId;
  readonly step: StepId;
  readonly page: PageNumber;
  readonly size: PageSize;
}
