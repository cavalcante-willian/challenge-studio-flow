import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from '@/presentation/ui/card/Card';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · ui · card · Card', () => {
  it('mostra o conteúdo que recebe', () => {
    render(
      <Card>
        <p>Renascer</p>
      </Card>,
    );
    expect(screen.getByText('Renascer')).toBeInTheDocument();
  });

  it('tem a borda, o fundo e o espaçamento do projeto, só com tokens do tema', () => {
    render(<Card data-testid='card' />);
    expect(screen.getByTestId('card')).toHaveClass('border-border', 'bg-card', 'p-4');
  });

  it('a classe de quem o usa vence a do cartão quando as duas disputam', () => {
    render(<Card data-testid='card' className='p-8' />);
    expect(screen.getByTestId('card')).toHaveClass('p-8');
    expect(screen.getByTestId('card')).not.toHaveClass('p-4');
  });

  it('repassa os atributos nativos de um div', () => {
    render(<Card data-testid='card' id='producao' />);
    expect(screen.getByTestId('card')).toHaveAttribute('id', 'producao');
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(
      <Card>
        <p>Renascer</p>
      </Card>,
    );
    await expectNoViolations(container);
  });
});
