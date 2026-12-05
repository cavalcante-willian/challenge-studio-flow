import { expect } from 'vitest';

import { type Target, type World } from './Target';

/** Um caso da bateria comum: o comportamento correto, dito uma vez para as duas implementações. */
export interface ContractCase {
  readonly id: string;
  readonly title: string;
  readonly run: (target: Target) => void | Promise<void>;
}

const FIVE_SCENES: World = {
  scenes: [
    { title: 'Cena Um', step: 1 },
    { title: 'Cena Dois', step: 2 },
    { title: 'Cena Tres', step: 3 },
    { title: 'Cena Quatro', step: 4 },
    { title: 'Cena Cinco', step: 5 },
  ],
};

const COLUMN_NAMES = [
  'Roteirizado',
  'Em pré-produção',
  'Em gravação',
  'Em pós-produção',
  'Finalizado',
];

const SKIPS: readonly (readonly [number, number])[] = [
  [1, 3],
  [1, 5],
  [2, 5],
];
const BACKS: readonly (readonly [number, number])[] = [
  [3, 1],
  [5, 4],
  [2, 1],
];

export const contractCases: readonly ContractCase[] = [
  {
    id: 'B1-avanca',
    title: 'avança para a etapa imediata',
    run: (target) => {
      expect(target.stepAfterMove(1, 2)).toBe(2);
      expect(target.stepAfterMove(4, 5)).toBe(5);
    },
  },
  {
    id: 'B1-pula',
    title: 'não permite pular etapas',
    run: (target) =>
      SKIPS.forEach(([from, to]) => expect(target.stepAfterMove(from, to)).toBe(from)),
  },
  {
    id: 'B1-volta',
    title: 'não permite voltar etapas',
    run: (target) =>
      BACKS.forEach(([from, to]) => expect(target.stepAfterMove(from, to)).toBe(from)),
  },
  {
    id: 'B1-alem',
    title: 'a última etapa não avança além da quinta',
    run: (target) => expect(target.stepAfterMove(5, 6)).toBe(5),
  },
  {
    id: 'B2-oferta',
    title: 'o formulário oferece só a etapa atual e a seguinte',
    run: (target) => expect(target.stepOptions(2)).toEqual(['Em pré-produção', 'Em gravação']),
  },
  {
    id: 'B2-ultima',
    title: 'na última etapa o formulário não oferece etapa seguinte',
    run: (target) => expect(target.stepOptions(5)).toEqual(['Finalizado']),
  },
  {
    id: 'colunas-e-cartoes',
    title: 'a página mostra as cinco colunas e as cenas de cada uma',
    run: async (target) => {
      const studio = await target.openStudio(FIVE_SCENES);
      COLUMN_NAMES.forEach((name) =>
        expect(studio.columnLabels().some((label) => label.includes(name))).toBe(true),
      );
      expect(studio.sceneTitles()).toEqual(expect.arrayContaining(['Cena Um', 'Cena Cinco']));
    },
  },
  {
    id: 'D10-erro-ao-carregar',
    title: 'se a lista de cenas falhar, a página avisa com um alerta',
    run: async (target) => {
      const studio = await target.openStudio({ ...FIVE_SCENES, loadFails: true });
      expect(studio.alerts().length).toBeGreaterThan(0);
    },
  },
  {
    id: 'D16-acessibilidade',
    title: 'a página carregada não tem violação de acessibilidade',
    run: async (target) => {
      const studio = await target.openStudio(FIVE_SCENES);
      expect(await studio.violations()).toEqual([]);
    },
  },
  {
    id: 'D1-verbo',
    title: 'gravar uma cena usa `PATCH` ou `PUT`',
    run: async (target) => {
      const studio = await target.openStudio(FIVE_SCENES);
      expect((await studio.saveFirstScene()).method).toMatch(/^(PATCH|PUT)$/);
    },
  },
  {
    id: 'B5-erro-da-api',
    title: 'se o servidor recusar a gravação, avisa e mantém o diálogo aberto',
    run: async (target) => {
      const studio = await target.openStudio({ ...FIVE_SCENES, save: 'not-found' });
      const result = await studio.saveFirstScene();
      expect([result.alertShown, result.dialogOpen]).toEqual([true, true]);
    },
  },
  {
    id: 'D3-rede-caiu',
    title: 'se a rede cair ao gravar, avisa e deixa gravar de novo',
    run: async (target) => {
      const studio = await target.openStudio({ ...FIVE_SCENES, save: 'network-down' });
      const result = await studio.saveFirstScene();
      expect([result.alertShown, result.saveEnabled]).toEqual([true, true]);
    },
  },
];
