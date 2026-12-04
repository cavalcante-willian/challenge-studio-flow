import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ProductionSelect } from '@/presentation/production/ProductionSelect';
import { productionCopy } from '@/presentation/production/productionCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';

const productions = [
  aProduction({ id: aProductionId('1'), name: 'Renascer' }),
  aProduction({ id: aProductionId('2'), name: 'Pantanal' }),
];

describe('presentation · production · ProductionSelect', () => {
  it('a lista tem o rótulo e uma opção por produção, com a escolhida marcada', () => {
    render(<ProductionSelect productions={productions} value='2' onChange={vi.fn()} />);
    const select = screen.getByRole('combobox', { name: productionCopy.label });
    expect(select).toHaveValue('2');
    expect(screen.getAllByRole('option').map(({ textContent }) => textContent)).toEqual([
      'Renascer',
      'Pantanal',
    ]);
  });

  it('escolher outra produção avisa com o id dela', async () => {
    const onChange = vi.fn();
    render(<ProductionSelect productions={productions} value='1' onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'Pantanal');
    expect(onChange).toHaveBeenCalledWith('2');
  });

  it('sem produção nenhuma, a lista fica desabilitada e vazia', () => {
    render(<ProductionSelect productions={[]} value='' onChange={vi.fn()} />);
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(screen.queryAllByRole('option')).toEqual([]);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(
      <ProductionSelect productions={productions} value='1' onChange={vi.fn()} />,
    );
    await expectNoViolations(container);
  });
});
