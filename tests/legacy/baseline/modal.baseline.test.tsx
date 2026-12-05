/**
 * TESTES DE CARACTERIZAÇÃO (baseline) do Modal de detalhes da cena.
 * Passam no código ORIGINAL e documentam os bugs B2, B4, B5, D1, D3, D9.
 */
import { Modal } from '@legacy/components/modal';
import { makeScene } from '@legacy/test/factories';
import {
  getDateInput,
  getStatusSelect,
  jsonResponse,
  mockFetch,
  renderModal,
  swallowUnhandledRejections,
} from '@legacy/test/helpers';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('baseline · Modal', () => {
  it('renderiza os campos da cena', () => {
    renderModal(makeScene({ title: 'O Encontro' }));
    expect(screen.getByDisplayValue('O Encontro')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Estúdio Central')).toBeInTheDocument();
  });

  it('B2: o select de status lista TODAS as 5 etapas', () => {
    renderModal(makeScene({ step: 1 }));
    const labels = Array.from(getStatusSelect().options).map((o) => o.textContent);
    expect(labels).toEqual([
      'Roteirizado',
      'Em pré-produção',
      'Em gravação',
      'Em pós-produção',
      'Finalizado',
    ]);
  });

  it('B4: aceita data de gravação no passado e salva', async () => {
    const fetchMock = mockFetch(() => Promise.resolve(jsonResponse({})));
    const { onUpdate } = renderModal();

    fireEvent.change(getDateInput(), { target: { value: '2000-01-01' } });
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(onUpdate).toHaveBeenCalled());
    expect(onUpdate.mock.calls[0][0].recordDate).toBe('2000-01-01');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('D1: salva com POST /scenes/:id (json-server espera PUT/PATCH)', async () => {
    const fetchMock = mockFetch(() => Promise.resolve(jsonResponse({})));
    renderModal(makeScene({ id: '7' }));

    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://api.test/scenes/7');
    expect(init?.method).toBe('POST');
  });

  it('B5: com resposta 404, chama onUpdate e fecha como se tivesse salvo', async () => {
    mockFetch(() => Promise.resolve(jsonResponse({ message: 'not found' }, 404)));
    const { onUpdate, onClose } = renderModal();

    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('D3: se o fetch lançar exceção, o botão fica preso em "Salvando..."', async () => {
    mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));
    const restore = swallowUnhandledRejections();
    const { onUpdate } = renderModal();

    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    const saving = () => screen.getByRole('button', { name: 'Salvando...' });
    await waitFor(() => expect(saving()).toBeDisabled());
    expect(onUpdate).not.toHaveBeenCalled();
    restore();
  });

  it('D9: o modal não reflete uma nova prop `scene` (useState só lê na montagem)', () => {
    const { rerender } = render(
      <Modal isOpen onClose={vi.fn()} scene={makeScene({ title: 'Versão 1' })} />,
    );
    rerender(<Modal isOpen onClose={vi.fn()} scene={makeScene({ title: 'Versão 2' })} />);

    expect(screen.getByDisplayValue('Versão 1')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('Versão 2')).not.toBeInTheDocument();
  });
});
