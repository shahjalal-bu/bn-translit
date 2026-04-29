import { BL_CONSONANTS, BL_VOWELS } from "./maps";

const isAsciiLetter = (c: string) => /^[a-z]$/.test(c);

// Diacritic-like marks that look like consonants in our map but should not
// trigger halant clustering: anusvara, visarga, chandrabindu.
const DIACRITICS = new Set(["ং", "ঃ", "ঁ"]);

/**
 * Convert Banglish (Roman phonetic) text to Bangla characters.
 *
 * Algorithm:
 *   - Greedy left-to-right tokenization, preferring longest known prefix.
 *   - Vowels render as full forms (আ, ই…) at word start, and as kar signs
 *     (া, ি…) after a consonant.
 *   - Consecutive consonants do NOT auto-insert halant. Bangla speakers
 *     write both "abdul" → আবদুল and আব্দুল and read both as the same
 *     word (the inherent vowel is implicit), so we leave consonants
 *     standalone for friendlier search matching. Type a doubled
 *     consonant for an explicit conjunct: "kk" → ক্ক.
 *   - Non-letter characters (digits, spaces, punctuation) pass through.
 *
 * @example
 *   toBangla("kalam")    // "কালাম"
 *   toBangla("shapla")   // "শাপলা"
 *   toBangla("abdul")    // "আবদুল"
 *   toBangla("ekkattor") // "এক্কত্তর" (doubled consonants → conjunct)
 */
export function toBangla(input: string): string {
    if (!input) return "";
    const lower = input.toLowerCase();
    let out = "";
    let i = 0;
    let prevWasConsonant = false;
    let prevConsonantKey: string | null = null;

    while (i < lower.length) {
        // Try consonant pairs first (longest match wins)
        let matched = false;
        for (const [key, val] of BL_CONSONANTS) {
            if (lower.startsWith(key, i)) {
                const isDiacritic = DIACRITICS.has(val);
                // Insert halant only when the user typed the same consonant
                // twice in a row (e.g., "kk" → ক্ক). Otherwise let consonants
                // sit side by side with implicit inherent vowels.
                if (
                    prevWasConsonant &&
                    !isDiacritic &&
                    prevConsonantKey !== null &&
                    prevConsonantKey === key
                ) {
                    out += "্"; // halant for explicit conjunct
                }
                out += val;
                prevWasConsonant = !isDiacritic;
                prevConsonantKey = isDiacritic ? null : key;
                i += key.length;
                matched = true;
                break;
            }
        }
        if (matched) continue;

        // Then vowels
        for (const [key, full, kar] of BL_VOWELS) {
            if (lower.startsWith(key, i)) {
                out += prevWasConsonant ? kar : full;
                prevWasConsonant = false;
                prevConsonantKey = null;
                i += key.length;
                matched = true;
                break;
            }
        }
        if (matched) continue;

        // Pass-through (digit, whitespace, punctuation, unknown)
        out += lower[i];
        if (!isAsciiLetter(lower[i])) {
            prevWasConsonant = false;
            prevConsonantKey = null;
        }
        i++;
    }

    return out;
}
