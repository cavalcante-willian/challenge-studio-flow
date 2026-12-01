/**
 * Junta a base da API, a rota e a consulta com `URL`, e nunca por concatenação de texto. A base
 * pode ter um caminho (`/v1`), que a rota relativa preserva: `https://api/v1` e `/scenes/7` dão
 * `https://api/v1/scenes/7`. Cada parâmetro da consulta é codificado, na ordem em que vem, e duas
 * requisições iguais dão a mesma URL.
 */
export const buildUrl = (
  baseUrl: string,
  path: string,
  query: Readonly<Record<string, string>> = {},
): string => {
  const base = new URL(baseUrl);
  base.pathname = base.pathname.replace(/\/?$/, '/');
  const url = new URL(path.replace(/^\//, ''), base);
  Object.entries(query).forEach(([name, value]) => url.searchParams.set(name, value));
  return url.toString();
};
