import { type ActionId } from '@/domain/action/ActionId';
import { type IdSource } from '@/domain/ports/IdSource';
import { makeBrand } from '@/domain/value/makeBrand';

/** A única forma de criar um `ActionId`: pede um identificador novo à porta e o marca. */
export const newActionId = (ids: IdSource): ActionId => makeBrand<string, 'ActionId'>(ids.next());
