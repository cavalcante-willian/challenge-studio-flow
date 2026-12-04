import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RecoveryScreen } from '@/presentation/app/RecoveryScreen';
import { appCopy } from '@/presentation/app/appCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · app · RecoveryScreen', () => {
  it('diz o que houve, com um título e um alerta', () => {
    render(<RecoveryScreen />);
    expect(screen.getByRole('heading', { level: 1, name: appCopy.recoveryTitle })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(appCopy.recoveryMessage);
  });

  it('o botão recarrega a página', async () => {
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    render(<RecoveryScreen />);
    await userEvent.click(screen.getByRole('button', { name: appCopy.reload }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<RecoveryScreen />);
    await expectNoViolations(container);
  });
});
