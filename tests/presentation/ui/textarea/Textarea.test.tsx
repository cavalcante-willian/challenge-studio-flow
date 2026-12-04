import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Textarea } from '@/presentation/ui/textarea/Textarea';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · ui · textarea · Textarea', () => {
  it('é um campo de várias linhas nativo, que o rótulo associado nomeia', () => {
    render(
      <>
        <label htmlFor='descricao'>Descrição</label>
        <Textarea id='descricao' />
      </>,
    );
    expect(screen.getByLabelText('Descrição')).toBeInstanceOf(HTMLTextAreaElement);
  });

  it('recebe o que a pessoa digita, inclusive a quebra de linha', async () => {
    render(<Textarea aria-label='Descrição' />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'a{Enter}b');
    expect(screen.getByRole('textbox')).toHaveValue('a\nb');
  });

  it('mostra o erro por aria-invalid, e a classe de quem usa vence a da base', () => {
    render(<Textarea aria-label='Descrição' aria-invalid className='min-h-32' />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeInvalid();
    expect(textarea).toHaveClass('min-h-32');
    expect(textarea).not.toHaveClass('min-h-20');
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<Textarea aria-label='Descrição' />);
    await expectNoViolations(container);
  });
});
