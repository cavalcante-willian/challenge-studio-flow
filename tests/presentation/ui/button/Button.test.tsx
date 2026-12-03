import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '@/presentation/ui/button/Button';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · ui · button · Button', () => {
  it('é um botão nativo com o texto como nome', () => {
    render(<Button>Salvar</Button>);
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument();
  });

  it('é type=button sem dizer, para não enviar um formulário sem querer', () => {
    render(<Button>Salvar</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('aceita type=submit quando quem o usa diz', () => {
    render(<Button type='submit'>Salvar</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('chama onClick ao clicar, e não chama quando está desabilitado', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <Button onClick={onClick}>Ativo</Button>
        <Button onClick={onClick} disabled>
          Inativo
        </Button>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Ativo' }));
    await user.click(screen.getByRole('button', { name: 'Inativo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('aplica a variante e o tamanho', () => {
    render(
      <Button variant='outline' size='icon'>
        x
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveClass('border-input', 'w-10');
  });

  it('a classe de quem o usa vence a do botão quando as duas disputam', () => {
    render(<Button className='px-8'>Salvar</Button>);
    expect(screen.getByRole('button')).toHaveClass('px-8');
    expect(screen.getByRole('button')).not.toHaveClass('px-4');
  });

  it('entrega o elemento em ref, que é uma propriedade comum', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Salvar</Button>);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('um botão só de ícone tem nome por aria-label', () => {
    render(
      <Button size='icon' aria-label='Fechar'>
        <svg aria-hidden='true' />
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<Button>Salvar</Button>);
    await expectNoViolations(container);
  });
});
