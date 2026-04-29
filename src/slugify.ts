import { toBanglish, ToBanglishOptions } from "./toBanglish";

export interface SlugifyOptions extends ToBanglishOptions {
    /** Separator used between words. Default: "-". */
    separator?: string;
    /** Lowercase the result. Default: true. */
    lowercase?: boolean;
    /** Strip accent / diacritic marks (e.g., naïve → naive). Default: true. */
    stripDiacritics?: boolean;
    /** Maximum length of the slug; truncates at the last separator. */
    maxLength?: number;
}

const NON_SLUG = /[^a-z0-9]+/gi;

/**
 * Build a URL-safe slug from any input. Accepts pure Bangla, mixed
 * Bangla/English, or already-romanized text.
 *
 *   - Bangla text is first transliterated to Banglish.
 *   - Diacritics are stripped (Unicode NFD + remove combining marks).
 *   - Non-alphanumeric runs collapse to the separator (default `-`).
 *   - Result is lowercased and trimmed of leading/trailing separators.
 *
 * @example
 *   slugify("জম জম পর্দা")            // "jom-jom-porda"
 *   slugify("Md. Shahjalal Khan")     // "md-shahjalal-khan"
 *   slugify("কালাম বেডিং, ফেনী")       // "kalam-beding-fheni"
 */
export function slugify(input: string, options: SlugifyOptions = {}): string {
    if (!input) return "";

    const {
        separator = "-",
        lowercase = true,
        stripDiacritics = true,
        maxLength,
        ...rest
    } = options;

    let text = toBanglish(input, rest);

    if (stripDiacritics) {
        text = text.normalize("NFD").replace(/[̀-ͯ]/g, "");
    }

    if (lowercase) text = text.toLowerCase();

    // Replace runs of non-slug chars with the separator
    text = text.replace(NON_SLUG, separator);

    // Trim leading/trailing separators
    const sepRe = new RegExp(`^${escapeRegex(separator)}+|${escapeRegex(separator)}+$`, "g");
    text = text.replace(sepRe, "");

    if (maxLength && text.length > maxLength) {
        const truncated = text.slice(0, maxLength);
        const lastSep = truncated.lastIndexOf(separator);
        text = lastSep > 0 ? truncated.slice(0, lastSep) : truncated;
    }

    return text;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
