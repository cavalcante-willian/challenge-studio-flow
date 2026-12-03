import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Confere que o `axe-core` não acusa violação de acessibilidade no que está renderizado. É um
 * piso, e não a prova de que a tela é acessível: o `jsdom` não calcula layout nem cor, e por isso a
 * regra de contraste fica desligada. O leitor de tela, o zoom e o arrastar real vão ao roteiro
 * manual.
 *
 * @param container - o elemento a auditar, em geral o `container` do `render`
 */
export const expectNoViolations = async (container: Element): Promise<void> => {
  const { violations } = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
};
