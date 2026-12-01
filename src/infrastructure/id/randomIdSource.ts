import { type IdSource } from '@/domain/ports/IdSource';

/** O adaptador de `IdSource` do navegador: um UUID v4 novo a cada chamada (`crypto.randomUUID`). */
export const randomIdSource: IdSource = {
  next: () => crypto.randomUUID(),
};
