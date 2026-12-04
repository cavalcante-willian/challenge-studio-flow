import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Select } from '@/presentation/ui/select/Select';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

const renderSelect = () =>
  render(
    <>
      <label htmlFor='etapa'>Etapa</label>
      <Select id='etapa' defaultValue='1'>
        <option value='1'>Roteirizado</option>
        <option value='2'>Em pré-produção</option>
      </Select>
    </>,
  );

describe('presentation · ui · select · Select', () => {
  it('é uma lista nativa, que o rótulo associado nomeia', () => {
    renderSelect();
    expect(screen.getByRole('combobox', { name: 'Etapa' })).toBeInTheDocument();
  });

  it('oferece as opções que recebe, e a pessoa escolhe uma', async () => {
    renderSelect();
    await userEvent.setup().selectOptions(screen.getByRole('combobox'), '2');
    expect(screen.getByRole('combobox')).toHaveValue('2');
  });

  it('mostra o erro por aria-invalid, e a classe de quem usa vence a da base', () => {
    render(<Select aria-label='Etapa' aria-invalid className='h-12' />);
    const select = screen.getByRole('combobox', { name: 'Etapa' });
    expect(select).toBeInvalid();
    expect(select).toHaveClass('h-12');
    expect(select).not.toHaveClass('h-10');
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderSelect();
    await expectNoViolations(container);
  });
});
