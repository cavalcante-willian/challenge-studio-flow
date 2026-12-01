/** Uma forma conhecida de segredo em texto livre e o que fica no lugar dela. */
export interface SecretPattern {
  /** Precisa ser global (`g`) e sem repetição aninhada, para não custar tempo com texto hostil. */
  readonly pattern: RegExp;
  readonly replacement: string;
}
