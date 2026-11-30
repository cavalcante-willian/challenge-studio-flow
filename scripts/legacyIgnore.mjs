// Lê `.legacyignore`: o código herdado do projeto original, que nenhuma ferramenta verifica.
// Uma entrada por linha; `#` começa um comentário; pasta termina em `/`.
import { existsSync, readFileSync } from 'node:fs';

/** As entradas da lista, na ordem do arquivo. Sem o arquivo, nada é herdado. */
export const legacyEntries = (file = '.legacyignore') =>
  existsSync(file)
    ? readFileSync(file, 'utf8')
        .split('\n')
        .map((line) => line.split('#')[0].trim())
        .filter((entry) => entry !== '')
    : [];

/** A entrada é uma pasta (termina em `/`) e vale para tudo o que há abaixo dela. */
export const isFolder = (entry) => entry.endsWith('/');

/** O padrão que um glob entende: `src/pages/` vira `src/pages/**`, e um arquivo fica como está. */
export const toGlob = (entry) => (isFolder(entry) ? `${entry}**` : entry);
