import { type Rule } from '@/domain/rule/Rule';

/** O texto tem ao menos um caractere que não é espaço. */
export const isNonBlankText: Rule<string> = (text) => text.trim() !== '';
