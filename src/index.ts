/**
 * bn-translit — Bidirectional Bangla ↔ Banglish transliteration.
 *
 * Public API:
 *   - toBangla(input)         Banglish (Roman) → Bangla
 *   - toBanglish(input, opts) Bangla → Banglish (Roman)
 *   - slugify(input, opts)    URL-safe slug from any input
 *   - searchPattern(input)    Regex pattern matching both forms
 */

export { toBangla } from "./toBangla";
export { toBanglish, type ToBanglishOptions } from "./toBanglish";
export { slugify, type SlugifyOptions } from "./slugify";
export { searchPattern } from "./searchPattern";
