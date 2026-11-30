/**
 * Junta a base da API e a rota com `URL`, e nunca por concatenação de texto. A base pode ter um
 * caminho (`/v1`), que a rota relativa preserva: `https://api/v1` e `/scenes/7` dão
 * `https://api/v1/scenes/7`.
 */
export const buildUrl = (baseUrl: string, path: string): string => {
  const base = new URL(baseUrl);
  base.pathname = base.pathname.replace(/\/?$/, '/');
  return new URL(path.replace(/^\//, ''), base).toString();
};
