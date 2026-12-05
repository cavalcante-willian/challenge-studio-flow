import { type Active, type Over } from '@dnd-kit/core';
import { describe, expect, it } from 'vitest';

import { announcementsFor } from '@/presentation/board/dnd/announcementsFor';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aColumnView } from '@tests/support/factories/aColumnView';

const columns = [
  aColumnView({ step: 1, scenes: aColumnOf(1, [['a', 1024]]).scenes }),
  aColumnView({ step: 2, label: 'Em pré-produção' }),
];
const announcements = announcementsFor(columns);

const active = { id: 'a' } as Active;
const overColumn = { id: 'column-2' } as Over;

describe('presentation · board · dnd · announcementsFor', () => {
  it('anuncia a cena que se pegou', () => {
    expect(announcements.onDragStart({ active })).toBe('Pegou a cena Cena.');
  });

  it('anuncia o destino sob a cena, e quando ela está fora de todos', () => {
    expect([
      announcements.onDragOver({ active, over: overColumn }),
      announcements.onDragOver({ active, over: null }),
    ]).toEqual(['Sobre a coluna Em pré-produção.', 'Fora de qualquer destino.']);
  });

  it('anuncia onde a cena foi solta, ou que voltou ao lugar quando foi solta fora', () => {
    expect([
      announcements.onDragEnd({ active, over: overColumn }),
      announcements.onDragEnd({ active, over: null }),
    ]).toEqual([
      'Soltou a cena Cena sobre a coluna Em pré-produção.',
      'Soltou a cena Cena fora de qualquer destino. Ela voltou ao lugar.',
    ]);
  });

  it('anuncia que cancelar devolveu a cena ao lugar', () => {
    expect(announcements.onDragCancel({ active, over: null })).toBe(
      'Arrastar cancelado. A cena voltou ao lugar.',
    );
  });
});
