import { type Brand } from '@/domain/value/Brand';

/**
 * O identificador de um gesto da pessoa (mover uma cena, salvar um formulário). É gerado no começo
 * do caso de uso e passado adiante como parâmetro, porque no navegador não há um contexto que o
 * carregue sozinho: aparece em todos os eventos do gesto e segue para o servidor no cabeçalho
 * `X-Request-Id`.
 */
export type ActionId = Brand<string, 'ActionId'>;
