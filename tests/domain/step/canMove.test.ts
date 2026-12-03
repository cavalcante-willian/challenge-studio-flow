import { describe, expect, it } from 'vitest';

import { type StepId } from '@/domain/step/StepId';
import { allStepIds } from '@/domain/step/allStepIds';
import { canMove } from '@/domain/step/canMove';

describe('domain · step · canMove', () => {
  it.each<[StepId, StepId]>([
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ])('permite avançar da etapa %i para a %i', (from, to) => {
    expect(canMove(from, to)).toBe(true);
  });

  it.each<[StepId, StepId]>([
    [1, 3],
    [1, 5],
    [2, 5],
  ])('recusa pular da etapa %i para a %i', (from, to) => {
    expect(canMove(from, to)).toBe(false);
  });

  it.each<[StepId, StepId]>([
    [2, 1],
    [5, 4],
    [3, 1],
  ])('recusa voltar da etapa %i para a %i', (from, to) => {
    expect(canMove(from, to)).toBe(false);
  });

  it.each(allStepIds)('recusa ficar na mesma etapa %i', (step) => {
    expect(canMove(step, step)).toBe(false);
  });

  it('recusa sair da última etapa para qualquer outra', () => {
    expect(allStepIds.map((to) => canMove(5, to))).toEqual([false, false, false, false, false]);
  });

  it('permite exatamente um destino por etapa, exceto a última', () => {
    const allowed = allStepIds.map((from) => allStepIds.filter((to) => canMove(from, to)).length);
    expect(allowed).toEqual([1, 1, 1, 1, 0]);
  });
});
