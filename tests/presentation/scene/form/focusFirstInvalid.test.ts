import { afterEach, describe, expect, it } from 'vitest';

import { focusFirstInvalid } from '@/presentation/scene/form/focusFirstInvalid';

const formWith = (html: string): HTMLFormElement => {
  const form = document.createElement('form');
  form.innerHTML = html;
  document.body.appendChild(form);
  return form;
};

describe('presentation · scene · form · focusFirstInvalid', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('leva o foco ao primeiro campo inválido, na ordem do formulário', () => {
    const form = formWith(
      '<input id="a" /><input id="b" aria-invalid="true" /><input id="c" aria-invalid="true" />',
    );
    focusFirstInvalid(form);
    expect(document.activeElement?.id).toBe('b');
  });

  it('sem campo inválido, o foco não muda', () => {
    const form = formWith('<input id="a" /><input id="b" aria-invalid="false" />');
    focusFirstInvalid(form);
    expect(document.activeElement).toBe(document.body);
  });

  it('sem formulário, não faz nada', () => {
    expect(() => focusFirstInvalid(null)).not.toThrow();
  });
});
