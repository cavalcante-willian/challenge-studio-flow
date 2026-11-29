import { type Rule } from '@/domain/rule/Rule';

/** O texto tem o formato `AAAA-MM-DD`, com zeros à esquerda (`2025-6-5` não tem). */
export const hasCalendarFormat: Rule<string> = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text);
