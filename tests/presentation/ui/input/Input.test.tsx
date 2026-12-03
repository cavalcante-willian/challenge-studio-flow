import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Input } from '@/presentation/ui/input/Input';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · ui · input · Input', () => {
  it('é um campo de texto nativo, que o rótulo associado nomeia', () => {
    render(
      <>
        <label htmlFor='title'>Título</label>
        <Input id='title' />
      </>,
    );
    expect(screen.getByLabelText('Título')).toBeInstanceOf(HTMLInputElement);
  });

  it('recebe o que a pessoa digita', async () => {
    const user = userEvent.setup();
    render(<Input aria-label='Título' />);
    await user.type(screen.getByRole('textbox', { name: 'Título' }), 'Chegada');
    expect(screen.getByRole('textbox')).toHaveValue('Chegada');
  });

  it('repassa os atributos nativos, como placeholder, type e disabled', () => {
    render(<Input aria-label='Episódio' placeholder='1' inputMode='numeric' disabled />);
    expect(screen.getByRole('textbox', { name: 'Episódio' })).toBeDisabled();
    expect(screen.getByPlaceholderText('1')).toHaveAttribute('inputmode', 'numeric');
  });

  it('o destaque de erro vem de aria-invalid, que o leitor de tela também anuncia', () => {
    render(<Input aria-label='Título' aria-invalid />);
    const input = screen.getByRole('textbox', { name: 'Título' });
    expect(input).toBeInvalid();
    expect(input).toHaveClass('aria-invalid:border-destructive');
  });

  it('a classe de quem o usa vence a do campo quando as duas disputam', () => {
    render(<Input aria-label='Título' className='h-12' />);
    expect(screen.getByRole('textbox')).toHaveClass('h-12');
    expect(screen.getByRole('textbox')).not.toHaveClass('h-10');
  });

  it('entrega o elemento em ref, que é uma propriedade comum', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label='Título' ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('textbox'));
  });

  it('não tem violação de acessibilidade com o rótulo', async () => {
    const { container } = render(<Input aria-label='Título' />);
    await expectNoViolations(container);
  });
});
