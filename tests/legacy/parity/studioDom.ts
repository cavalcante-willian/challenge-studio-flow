import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';

import { type SaveResult } from './Target';

const SETTLE_MS = 30;

/** Deixa os pedidos de mentira e as atualizações de tela que eles causam terminarem. */
export const settle = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
  });
};

/** As mensagens anunciadas como alerta. */
export const alertsOnScreen = (): string[] =>
  screen.queryAllByRole('alert').map((alert) => alert.textContent ?? '');

/** O texto dos títulos de coluna, que nas duas implementações são `h2`. */
export const columnLabelsOnScreen = (): string[] =>
  screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent ?? '');

/** As violações que o `axe-core` acusa, menos o contraste, que o `jsdom` não calcula. */
export const violationsOnScreen = async (): Promise<string[]> => {
  const { violations } = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return violations.map(({ id }) => id);
};

/**
 * Abre a cena, muda o título para forçar uma gravação e manda gravar. Só a tela é usada, e por
 * isso o mesmo roteiro serve às duas implementações.
 *
 * @param title - o título da cena que está na tela
 * @param lastMethod - o verbo do último pedido de gravar que saiu, se algum
 */
export const saveFromScreen = async (
  title: string,
  lastMethod: () => string | undefined,
): Promise<SaveResult> => {
  const user = userEvent.setup();
  await user.click(screen.getByText(title));
  await user.type(await screen.findByDisplayValue(title), '!');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));
  await settle();
  const save = screen.queryByRole('button', { name: 'Salvar' });
  return {
    method: lastMethod(),
    alertShown: alertsOnScreen().length > 0,
    dialogOpen: screen.queryByRole('dialog') !== null,
    saveEnabled: save !== null && !(save as HTMLButtonElement).disabled,
  };
};
