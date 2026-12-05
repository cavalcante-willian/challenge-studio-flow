/** O que o servidor responde a um pedido de gravar uma cena. */
export type SaveAnswer = 'ok' | 'not-found' | 'network-down';

/** O mundo em que a página abre: as cenas que o servidor tem e como ele se comporta. */
export interface World {
  readonly scenes: readonly { readonly title: string; readonly step: number }[];
  /** O servidor falha ao listar as cenas. */
  readonly loadFails?: boolean;
  /** Como o servidor responde ao gravar; sem isto, grava. */
  readonly save?: SaveAnswer;
}

/** O que aconteceu depois de abrir a primeira cena e mandar gravar. */
export interface SaveResult {
  /** O verbo HTTP do pedido de gravar, se algum saiu. */
  readonly method: string | undefined;
  /** Alguma mensagem de erro foi anunciada (`role="alert"`). */
  readonly alertShown: boolean;
  /** O diálogo de detalhes continua aberto. */
  readonly dialogOpen: boolean;
  /** O botão de gravar está liberado para outra tentativa. */
  readonly saveEnabled: boolean;
}

/** A página do estúdio aberta, vista como a pessoa a vê. */
export interface Studio {
  /** Os títulos das colunas, na ordem. */
  columnLabels(): string[];
  /** Os títulos das cenas que estão na tela. */
  sceneTitles(): string[];
  /** As mensagens anunciadas como alerta (`role="alert"`). */
  alerts(): string[];
  /** As violações de acessibilidade que o `axe-core` acusa na página. */
  violations(): Promise<string[]>;
  /** Abre a primeira cena, manda gravar e diz o que aconteceu. */
  saveFirstScene(): Promise<SaveResult>;
}

/**
 * O que a bateria precisa saber de uma implementação: uma ponta para o código original, que vem
 * extraído do histórico do git, e outra para o código novo. Cada caso da bateria só fala com esta
 * interface, e por isso roda igual nas duas.
 */
export interface Target {
  readonly name: string;
  /** Os casos que esta implementação ainda não cumpre, pelo identificador. */
  readonly knownDefects: readonly string[];
  /** A etapa em que a cena fica depois de pedir para movê-la de `from` para `to`. */
  stepAfterMove(from: number, to: number): number;
  /** Os rótulos das etapas que o formulário de uma cena naquela etapa oferece. */
  stepOptions(step: number): string[];
  /** Abre a página do estúdio no mundo dado, já com o primeiro carregamento resolvido. */
  openStudio(world: World): Promise<Studio>;
  /** Desfaz o que a abertura deixou de fora do que o Testing Library limpa sozinho. */
  cleanup(): void;
}
