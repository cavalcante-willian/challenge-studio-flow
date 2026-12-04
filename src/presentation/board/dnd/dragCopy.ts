/** Os textos do arrastar, num lugar só: o leitor de tela os lê, e o teste importa o texto. */
export const dragCopy = {
  roleDescription: 'cena arrastável',
  instructions: [
    'Para pegar a cena, aperte Espaço.',
    'Use as setas para escolher o destino e aperte Espaço de novo para soltar.',
    'Esc cancela.',
  ].join(' '),
  handleLabel: (title: string): string => `Arrastar a cena ${title}`,
  picked: (title: string): string => `Pegou a cena ${title}.`,
  over: (target: string): string => `Sobre ${target}.`,
  overNothing: 'Fora de qualquer destino.',
  dropped: (title: string, target: string): string => `Soltou a cena ${title} sobre ${target}.`,
  droppedOutside: (title: string): string =>
    `Soltou a cena ${title} fora de qualquer destino. Ela voltou ao lugar.`,
  cancelled: 'Arrastar cancelado. A cena voltou ao lugar.',
  columnOf: (label: string): string => `a coluna ${label}`,
  sceneOf: (title: string): string => `a cena ${title}`,
} as const;
