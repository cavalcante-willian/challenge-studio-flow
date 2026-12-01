import { describe, expect, it } from 'vitest';

import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';
import { parseSceneTitle } from '@/domain/scene/title/parseSceneTitle';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · title · parseSceneTitle', () => {
  it('lê o título como o próprio texto', () => {
    expect(outcomeOf(parseSceneTitle('A Chegada'))).toEqual({ value: 'A Chegada' });
  });

  it('tira os espaços das pontas, e "  Cena  " e "Cena" são o mesmo título', () => {
    expect(outcomeOf(parseSceneTitle('  Cena  '))).toEqual(outcomeOf(parseSceneTitle('Cena')));
  });

  it('não mexe no que está no meio do texto', () => {
    expect(outcomeOf(parseSceneTitle('A  Chegada'))).toEqual({ value: 'A  Chegada' });
  });

  it.each(['', '   ', 'a'.repeat(81), 'A\tChegada', '\u0000'])(
    'recusa %j com InvalidSceneTitle',
    (text) => {
      expect(outcomeOf(parseSceneTitle(text))).toEqual({ error: invalidSceneTitleError() });
    },
  );

  it('aceita o título no limite, depois de tirar as pontas', () => {
    expect(outcomeOf(parseSceneTitle(` ${'a'.repeat(80)} `))).toEqual({ value: 'a'.repeat(80) });
  });
});
