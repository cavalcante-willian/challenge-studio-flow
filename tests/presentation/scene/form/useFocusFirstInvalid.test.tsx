import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { type FieldErrors } from '@/domain/validation/FieldErrors';
import { useFocusFirstInvalid } from '@/presentation/scene/form/useFocusFirstInvalid';

const Probe = ({ errors }: { readonly errors: FieldErrors }) => {
  const form = useFocusFirstInvalid(errors);
  return (
    <form ref={form}>
      <input aria-label='Título' aria-invalid={errors['title'] !== undefined} />
      <input aria-label='Episódio' aria-invalid={errors['episode'] !== undefined} />
    </form>
  );
};

describe('presentation · scene · form · useFocusFirstInvalid', () => {
  it('sem erro, o foco não vai a nenhum campo', () => {
    render(<Probe errors={{}} />);
    expect(document.activeElement).toBe(document.body);
  });

  it('quando os erros mudam, o foco vai ao primeiro campo inválido', () => {
    const { rerender } = render(<Probe errors={{}} />);
    rerender(<Probe errors={{ episode: ['Informe o episódio.'] }} />);
    expect(screen.getByLabelText('Episódio')).toHaveFocus();
  });

  it('com dois campos inválidos, o foco vai ao primeiro deles', () => {
    const { rerender } = render(<Probe errors={{}} />);
    rerender(<Probe errors={{ title: ['A.'], episode: ['B.'] }} />);
    expect(screen.getByLabelText('Título')).toHaveFocus();
  });
});
