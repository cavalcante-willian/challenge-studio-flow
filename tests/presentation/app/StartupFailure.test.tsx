import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StartupFailure } from '@/presentation/app/StartupFailure';
import { appCopy } from '@/presentation/app/appCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · app · StartupFailure', () => {
  it('mostra o título, a mensagem do erro como alerta e o que conferir', () => {
    render(<StartupFailure message='Configuração do ambiente inválida.' />);
    expect(
      screen.getByRole('heading', { level: 1, name: appCopy.startupFailureTitle }),
    ).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Configuração do ambiente inválida.');
    expect(screen.getByText(appCopy.startupFailureHint)).toBeVisible();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<StartupFailure message='Configuração do ambiente inválida.' />);
    await expectNoViolations(container);
  });
});
