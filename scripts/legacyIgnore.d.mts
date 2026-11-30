/** As entradas de `.legacyignore`, na ordem do arquivo. */
export declare const legacyEntries: (file?: string) => string[];

/** A entrada é uma pasta (termina em `/`). */
export declare const isFolder: (entry: string) => boolean;

/** O padrão de glob da entrada: `pasta/` vira `pasta/**`. */
export declare const toGlob: (entry: string) => string;
