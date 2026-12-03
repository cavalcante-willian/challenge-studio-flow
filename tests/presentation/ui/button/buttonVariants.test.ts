import { describe, expect, it } from 'vitest';

import { buttonVariants } from '@/presentation/ui/button/buttonVariants';

describe('presentation · ui · button · buttonVariants', () => {
  it('sem escolha, é o botão padrão de tamanho padrão', () => {
    const classes = buttonVariants();
    expect(classes).toContain('bg-primary');
    expect(classes).toContain('h-10 px-4');
  });

  it.each([
    ['default', 'bg-primary'],
    ['outline', 'border-input'],
    ['ghost', 'hover:bg-accent'],
  ] as const)('a variante %s traz a classe %s', (variant, expected) => {
    expect(buttonVariants({ variant })).toContain(expected);
  });

  it('o tamanho icon é um quadrado', () => {
    expect(buttonVariants({ size: 'icon' })).toContain('h-10 w-10');
  });

  it.each(['default', 'outline', 'ghost'] as const)(
    'a variante %s mostra o foco e respeita o movimento reduzido',
    (variant) => {
      const classes = buttonVariants({ variant });
      expect(classes).toContain('focus-visible:ring-2');
      expect(classes).toContain('motion-reduce:transition-none');
    },
  );

  it('nenhuma variante usa cor fixa: só tokens do tema', () => {
    const all = (['default', 'outline', 'ghost'] as const).map((variant) =>
      buttonVariants({ variant }),
    );
    expect(all.filter((classes) => /#|text-white|-zinc-/.test(classes))).toEqual([]);
  });
});
