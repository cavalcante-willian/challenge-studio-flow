import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AppErrorBoundary } from '@/presentation/app/AppErrorBoundary';
import { appCopy } from '@/presentation/app/appCopy';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';

const Broken = (): never => {
  throw new TypeError('quebrou ao renderizar');
};

// o React escreve o erro de renderização no console; o teste só o silencia
const quietly = <T,>(run: () => T): T => {
  const spy = vi.spyOn(globalThis.console, 'error').mockImplementation(() => undefined);
  const result = run();
  spy.mockRestore();
  return result;
};

describe('presentation · app · AppErrorBoundary', () => {
  it('sem erro, mostra a árvore que protege', () => {
    render(
      <AppErrorBoundary log={logRecorderFake()}>
        <p>Quadro</p>
      </AppErrorBoundary>,
    );
    expect(screen.getByText('Quadro')).toBeInTheDocument();
  });

  it('se a árvore lança ao renderizar, mostra a tela de recuperação no lugar dela', () => {
    quietly(() =>
      render(
        <AppErrorBoundary log={logRecorderFake()}>
          <Broken />
        </AppErrorBoundary>,
      ),
    );
    expect(screen.getByRole('heading', { name: appCopy.recoveryTitle })).toBeInTheDocument();
  });

  it('registra o erro como `app.render_error`, com o nome e a mensagem', () => {
    const log = logRecorderFake();
    quietly(() =>
      render(
        <AppErrorBoundary log={log}>
          <Broken />
        </AppErrorBoundary>,
      ),
    );
    expect(log.events).toMatchObject([
      {
        level: 'critical',
        event: 'app.render_error',
        fields: { errorName: 'TypeError', errorMessage: 'quebrou ao renderizar' },
      },
    ]);
  });
});
