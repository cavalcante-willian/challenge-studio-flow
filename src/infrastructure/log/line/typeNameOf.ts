/** O nome do tipo do valor, com `null` à parte: `typeof null` diria `object`. */
export const typeNameOf = (value: unknown): string => (value === null ? 'null' : typeof value);
