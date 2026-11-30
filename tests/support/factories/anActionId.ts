import { type ActionId } from '@/domain/action/ActionId';
import { makeBrand } from '@/domain/value/makeBrand';

/** Um `ActionId` para os testes. */
export const anActionId = (text = 'gesto-1'): ActionId => makeBrand<string, 'ActionId'>(text);
