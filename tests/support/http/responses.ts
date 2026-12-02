/** Uma resposta com corpo JSON, como a de um servidor que respondeu bem. */
export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/**
 * Uma resposta de sucesso com corpo JSON e cabeçalhos a mais, como o `X-Total-Count` que o
 * servidor manda numa listagem.
 */
export const jsonResponseWithHeaders = (
  body: unknown,
  headers: Readonly<Record<string, string>>,
): Response =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

/**
 * Uma resposta com corpo HTML, como a do 400 e a do 500 do servidor do desafio: o texto traz o
 * começo de uma pilha, que nunca pode chegar ao log nem à tela.
 */
export const htmlResponse = (status: number): Response =>
  new Response('<!DOCTYPE html><pre>Error: Insert failed at /srv/api/db.js:42</pre>', {
    status,
    headers: { 'Content-Type': 'text/html' },
  });
