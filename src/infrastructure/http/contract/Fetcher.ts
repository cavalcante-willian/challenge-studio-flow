/**
 * A função que envia uma requisição pela rede, com a forma do `fetch` do navegador. O cliente a
 * recebe por parâmetro, e é a composição que entrega o `fetch` de verdade: assim o teste troca a
 * rede por uma função que devolve a resposta que ele quiser.
 */
export type Fetcher = (input: string, init: RequestInit) => Promise<Response>;
