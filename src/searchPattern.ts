import { toBangla } from "./toBangla";
import { toBanglish } from "./toBanglish";

const REGEX_SPECIAL = /[.*+?^${}()|[\]\\]/g;
const escapeRegex = (s: string) => s.replace(REGEX_SPECIAL, "\\$&");

/**
 * Build a regex-pattern string that matches both the original input AND its
 * transliteration in the opposite script. Use this for search inputs where the
 * user might type either Banglish or Bangla.
 *
 * The result is suitable for MongoDB `$regex` or `new RegExp(...)`.
 *
 * @example
 *   searchPattern("kalam")  // "kalam|কালাম"
 *   searchPattern("কালাম")  // "কালাম|kalam"
 *   searchPattern("0170")   // "0170"   (digits — no transliteration)
 *
 * @example MongoDB
 *   const pattern = searchPattern(req.query.q);
 *   await User.find({ name: { $regex: pattern, $options: "i" } });
 */
export function searchPattern(input: string): string {
    const trimmed = input.trim();
    if (!trimmed) return "";

    const patterns = new Set<string>();
    patterns.add(escapeRegex(trimmed));

    // If input has ASCII letters, also try Banglish → Bangla
    if (/[a-zA-Z]/.test(trimmed)) {
        const bangla = toBangla(trimmed);
        if (bangla && bangla !== trimmed) patterns.add(escapeRegex(bangla));
    }

    // If input has Bangla letters, also try Bangla → Banglish (with schwa
    // deletion off, which often produces a more search-friendly form).
    if (/[ঀ-৿]/.test(trimmed)) {
        const banglish = toBanglish(trimmed, { schwaDeletion: false });
        if (banglish && banglish !== trimmed) patterns.add(escapeRegex(banglish));
        const banglishLean = toBanglish(trimmed, { schwaDeletion: true });
        if (banglishLean && banglishLean !== trimmed) patterns.add(escapeRegex(banglishLean));
    }

    return Array.from(patterns).join("|");
}
