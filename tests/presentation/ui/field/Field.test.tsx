import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Field } from '@/presentation/ui/field/Field';
import { Input } from '@/presentation/ui/input/Input';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

const renderField = (errors: readonly string[]) =>
  render(
    <Field label='Título' errors={errors}>
      {(control) => <Input {...control} />}
    </Field>,
  );

describe('presentation · ui · field · Field', () => {
  it('o rótulo é um label associado: o campo é encontrado por ele', () => {
    renderField([]);
    expect(screen.getByLabelText('Título')).toBeInstanceOf(HTMLInputElement);
  });

  it('sem erro, o campo não é inválido nem aponta para descrição', () => {
    renderField([]);
    const input = screen.getByLabelText('Título');
    expect(input).toBeValid();
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('com erro, o campo é inválido e o erro é anunciado como alerta e ligado a ele', () => {
    renderField(['Informe um título.']);
    const input = screen.getByLabelText('Título');
    expect(input).toBeInvalid();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Informe um título.');
    expect(input).toHaveAttribute('aria-describedby', alert.id);
  });

  it('com dois erros, o campo aponta para os dois, em ordem', () => {
    renderField(['Primeiro.', 'Segundo.']);
    const ids = screen.getAllByRole('alert').map((alert) => alert.id);
    expect(screen.getByLabelText('Título')).toHaveAttribute('aria-describedby', ids.join(' '));
  });

  it('dois campos não compartilham identificador', () => {
    render(
      <>
        <Field label='A' errors={[]}>
          {(control) => <Input {...control} />}
        </Field>
        <Field label='B' errors={[]}>
          {(control) => <Input {...control} />}
        </Field>
      </>,
    );
    expect(screen.getByLabelText('A').id).not.toBe(screen.getByLabelText('B').id);
  });

  it('não tem violação de acessibilidade, com e sem erro', async () => {
    const { container } = renderField(['Informe um título.']);
    await expectNoViolations(container);
  });
});
