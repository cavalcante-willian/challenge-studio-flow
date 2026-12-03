import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ErrorMessages } from '@/presentation/common/ErrorMessages';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · common · ErrorMessages', () => {
  it('sem mensagem, não mostra nada', () => {
    const { container } = render(<ErrorMessages ids={[]} messages={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('mostra uma mensagem como alerta, com o id que recebeu', () => {
    render(<ErrorMessages ids={['erro-1']} messages={['Título obrigatório.']} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Título obrigatório.');
    expect(alert).toHaveAttribute('id', 'erro-1');
  });

  it('mostra um alerta por mensagem, na ordem, cada um com o seu id', () => {
    render(<ErrorMessages ids={['a', 'b']} messages={['Primeira.', 'Segunda.']} />);
    expect(screen.getAllByRole('alert').map((alert) => [alert.id, alert.textContent])).toEqual([
      ['a', 'Primeira.'],
      ['b', 'Segunda.'],
    ]);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<ErrorMessages ids={['a']} messages={['Falhou.']} />);
    await expectNoViolations(container);
  });
});
