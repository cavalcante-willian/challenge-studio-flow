import { type OperationId } from '@/domain/board/state/OperationId';
import { type IdSource } from '@/domain/ports/IdSource';
import { makeBrand } from '@/domain/value/makeBrand';

/** A única forma de criar um `OperationId`: pede um identificador novo à porta e o marca. */
export const newOperationId = (ids: IdSource): OperationId =>
  makeBrand<string, 'OperationId'>(ids.next());
