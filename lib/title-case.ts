/** Words that keep their own casing even when a heading capitalises everything. */
const KEEP = new Set(["npm", "npx", "pnpm", "pgvector", "shadcn"]);

/** File names, commands, versions and brands such as n8n, next.config.ts, iOS. */
const hasOwnCasing = (word: string) =>
  KEEP.has(word.toLowerCase()) || /[\d_@/\\]/.test(word) || /\w\.\w/.test(word) || /^\p{Ll}+\p{Lu}/u.test(word);

/**
 * Heading style for the site: the first letter of every word is a capital.
 * Letters after the first are left alone, so "AI" and "FTEs" survive.
 */
export function titleCase(text: string): string {
  return text.replace(/\S+/g, (token) => {
    const word = token.replace(/^[^\p{L}\d.]+|[^\p{L}\d]+$/gu, "");
    if (!word || word.startsWith(".") || hasOwnCasing(word)) return token;
    // Each part of a hyphenated word counts as a word: spec-driven -> Spec-Driven
    return token.replace(/(^|[^\p{L}\p{M}'’])(\p{Ll})/gu, (_, before: string, letter: string) => before + letter.toUpperCase());
  });
}
