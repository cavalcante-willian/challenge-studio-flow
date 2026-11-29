import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pathsOf = (folder: string, entry: { name: string; isDirectory(): boolean }): string[] =>
  entry.isDirectory() ? listFiles(join(folder, entry.name)) : [join(folder, entry.name)];

/** Todos os arquivos `.ts` e `.tsx` abaixo da pasta; pasta que não existe não tem arquivo. */
export const listFiles = (folder: string): string[] =>
  existsSync(folder)
    ? readdirSync(folder, { withFileTypes: true })
        .flatMap((entry) => pathsOf(folder, entry))
        .filter((path) => /\.tsx?$/.test(path))
    : [];
