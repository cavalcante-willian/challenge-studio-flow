import { describe, expect, it } from 'vitest';

import { dragCopy } from '@/presentation/board/dnd/dragCopy';

describe('presentation · board · dnd · dragCopy', () => {
  it('as instruções dizem como pegar, escolher, soltar e cancelar, em português', () => {
    expect(dragCopy.instructions).toContain('Espaço');
    expect(dragCopy.instructions).toContain('setas');
    expect(dragCopy.instructions).toContain('Esc');
  });

  it('a alça tem um nome que diz qual cena arrasta', () => {
    expect(dragCopy.handleLabel('Chegada')).toBe('Arrastar a cena Chegada');
  });

  it('os anúncios dizem a cena pega, o destino e como terminou', () => {
    expect([
      dragCopy.picked('Chegada'),
      dragCopy.over('a coluna Em gravação'),
      dragCopy.dropped('Chegada', 'a coluna Em gravação'),
      dragCopy.droppedOutside('Chegada'),
    ]).toEqual([
      'Pegou a cena Chegada.',
      'Sobre a coluna Em gravação.',
      'Soltou a cena Chegada sobre a coluna Em gravação.',
      'Soltou a cena Chegada fora de qualquer destino. Ela voltou ao lugar.',
    ]);
  });

  it('o cancelamento e o "fora de qualquer destino" dizem que a cena voltou ou onde está', () => {
    expect([dragCopy.cancelled, dragCopy.overNothing]).toEqual([
      'Arrastar cancelado. A cena voltou ao lugar.',
      'Fora de qualquer destino.',
    ]);
  });

  it('os nomes de alvo são "a coluna X" e "a cena Y"', () => {
    expect([dragCopy.columnOf('Roteirizado'), dragCopy.sceneOf('Chegada')]).toEqual([
      'a coluna Roteirizado',
      'a cena Chegada',
    ]);
  });
});
