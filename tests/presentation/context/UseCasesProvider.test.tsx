import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { useUseCases } from '@/presentation/context/useUseCases';

import { aUseCases } from '@tests/support/factories/aUseCases';

const Probe = () => <p>{useUseCases().moveScene === moveScene ? 'este' : 'outro'}</p>;
const moveScene = aUseCases().moveScene;

describe('presentation · context · UseCasesProvider', () => {
  it('mostra a árvore que recebe', () => {
    render(
      <UseCasesProvider useCases={aUseCases()}>
        <p>Quadro</p>
      </UseCasesProvider>,
    );
    expect(screen.getByText('Quadro')).toBeInTheDocument();
  });

  it('entrega à árvore o mesmo conjunto de casos de uso que recebeu', () => {
    render(
      <UseCasesProvider useCases={aUseCases({ moveScene })}>
        <Probe />
      </UseCasesProvider>,
    );
    expect(screen.getByText('este')).toBeInTheDocument();
  });
});
