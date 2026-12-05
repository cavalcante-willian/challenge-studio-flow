/**
 * Defeito do Modal do código original que não tem par no código novo: a data de gravação. O código
 * novo não tem esse campo (os carimbos de tempo da cena são do sistema), e por isso o caso não está
 * na bateria comum. O teste descreve o comportamento correto e passa enquanto o original continuar
 * falhando nele (`it.fails`).
 */
import { getDateInput, jsonResponse, mockFetch, renderModal } from '@legacy/test/helpers';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

const save = () => userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

describe('defeitos conhecidos · Modal', () => {
  it.fails('B4: rejeita data de gravação no passado (sem chamar a API)', async () => {
    const fetchMock = mockFetch(() => Promise.resolve(jsonResponse({})));
    const { onUpdate } = renderModal();

    fireEvent.change(getDateInput(), { target: { value: '2000-01-01' } });
    await save();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(onUpdate).not.toHaveBeenCalled();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('B4: aceita a data de hoje', async () => {
    mockFetch(() => Promise.resolve(jsonResponse({})));
    const { onUpdate } = renderModal();
    const d = new Date();
    const today = [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((n, i) => (i === 0 ? String(n) : String(n).padStart(2, '0')))
      .join('-');

    fireEvent.change(getDateInput(), { target: { value: today } });
    await save();

    await waitFor(() => expect(onUpdate).toHaveBeenCalled());
  });
});
