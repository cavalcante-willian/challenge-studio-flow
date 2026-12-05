import { type Plugin } from 'vite';

/** O plugin que liga `@legacy/` e os `@/` da cópia à pasta extraída do código original. */
export declare const legacyAlias: (projectSrc: string) => Plugin;
