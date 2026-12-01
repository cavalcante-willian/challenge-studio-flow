// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { singleLine } from '@/infrastructure/log/line/singleLine';

describe('infrastructure · log · line · singleLine', () => {
  it.each([
    ['a\nb', 'a_b'],
    ['a\r\nb', 'a__b'],
    ['a\tb', 'a_b'],
    ['a\u0000b', 'a_b'],
    ['a\u001bb', 'a_b'],
  ])('troca a quebra de linha e o caractere de controle de %j por _', (text, expected) => {
    expect(singleLine(text)).toBe(expected);
  });

  it.each([0x2028, 0x2029])('troca o separador Unicode U+%i por _', (codePoint) => {
    expect(singleLine(`a${String.fromCodePoint(codePoint)}b`)).toBe('a_b');
  });

  it('deixa o texto forjado na mesma linha, e não numa linha que o sistema não escreveu', () => {
    expect(singleLine('ok\nERROR fake.event x=1')).toBe('ok_ERROR fake.event x=1');
  });

  it('deixa passar o texto comum, com acento e espaço', () => {
    expect(singleLine('cena movida: ação concluída')).toBe('cena movida: ação concluída');
  });
});
