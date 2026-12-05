import { describe, expect, it } from 'vitest';

import { type StepId } from '@/domain/step/StepId';
import { canMove } from '@/domain/step/canMove';

import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();
const ids = steps.map(({ id }) => id);

/** Um fluxo cujos ids não seguem a ordem: a seguinte de cada etapa é a da lista, e não o id + 1. */
const shuffled = [
  { id: 30, label: 'Primeira', description: '' },
  { id: 10, label: 'Segunda', description: '' },
  { id: 20, label: 'Terceira', description: '' },
];

describe('domain · step · canMove', () => {
  it.each<[StepId, StepId]>([
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ])('permite avançar da etapa %i para a %i', (from, to) => {
    expect(canMove(steps, from, to)).toBe(true);
  });

  it.each<[StepId, StepId]>([
    [1, 3],
    [1, 5],
    [2, 5],
  ])('recusa pular da etapa %i para a %i', (from, to) => {
    expect(canMove(steps, from, to)).toBe(false);
  });

  it.each<[StepId, StepId]>([
    [2, 1],
    [5, 4],
    [3, 1],
  ])('recusa voltar da etapa %i para a %i', (from, to) => {
    expect(canMove(steps, from, to)).toBe(false);
  });

  it.each(ids)('recusa ficar na mesma etapa %i', (step) => {
    expect(canMove(steps, step, step)).toBe(false);
  });

  it('recusa sair da última etapa para qualquer outra', () => {
    expect(ids.map((to) => canMove(steps, 5, to))).toEqual([false, false, false, false, false]);
  });

  it('permite exatamente um destino por etapa, exceto a última', () => {
    const allowed = ids.map((from) => ids.filter((to) => canMove(steps, from, to)).length);
    expect(allowed).toEqual([1, 1, 1, 1, 0]);
  });

  it('a seguinte é a da lista, e não o id seguinte: com ids fora de ordem', () => {
    expect([
      canMove(shuffled, 30, 10),
      canMove(shuffled, 10, 20),
      canMove(shuffled, 30, 20),
    ]).toEqual([true, true, false]);
  });

  it('recusa sair de, ou ir para, uma etapa que a produção não tem', () => {
    expect([canMove(steps, 9, 1), canMove(steps, 1, 9), canMove(steps, 5, 9)]).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('numa produção de duas etapas, só dá para ir da primeira à segunda', () => {
    const two = steps.slice(0, 2);
    expect([canMove(two, 1, 2), canMove(two, 2, 1), canMove(two, 2, 3)]).toEqual([
      true,
      false,
      false,
    ]);
  });
});
