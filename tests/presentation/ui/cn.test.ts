import { describe, expect, it } from 'vitest';

import { cn } from '@/presentation/ui/cn';

describe('presentation · ui · cn', () => {
  it('junta as classes na ordem em que vieram', () => {
    expect(cn('flex', 'gap-2')).toBe('flex gap-2');
  });

  it('descarta o que é falso: nada, falso e texto vazio', () => {
    expect(cn('flex', undefined, null, false, '', 'gap-2')).toBe('flex gap-2');
  });

  it('aceita um objeto e fica só com as chaves verdadeiras', () => {
    expect(cn({ 'bg-primary': true, 'bg-accent': false })).toBe('bg-primary');
  });

  it('quando duas classes disputam a mesma propriedade, a última vence', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('não confunde propriedades diferentes: a cor do texto não anula o tamanho', () => {
    expect(cn('text-sm', 'text-primary')).toBe('text-sm text-primary');
  });
});
