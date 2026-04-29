import {
    BN_CONSONANTS,
    BN_VOWELS_FULL,
    BN_VOWELS_KAR,
    BN_DIGITS,
    HALANT,
    ANUSVARA,
    VISARGA,
    CHANDRABINDU,
    INHERENT_VOWEL,
} from "./maps";

export interface ToBanglishOptions {
    /**
     * If true (default), apply schwa deletion: drop the inherent vowel from
     * word-final consonants so "রহমান" → "rohman" rather than "rohomana".
     * Disable for a strict character-by-character transliteration.
     */
    schwaDeletion?: boolean;

    /**
     * Roman letter to use for the inherent vowel (অ-sound) when a consonant
     * has no explicit vowel sign. Default `"o"` — Avro convention.
     * Common alternative: `"a"` — feels more natural in English-only contexts.
     */
    inherentVowel?: string;
}

const isWordBoundary = (ch: string | undefined): boolean =>
    ch === undefined || /\s|[.,!?;:'"()/\-_–—]/.test(ch);

// Unicode codepoints for nukta-bearing letters. Built at runtime so the
// constants don't depend on how the source file is encoded — Bangla NFC
// excludes these compositions (UAX #15 §5.7), so editors can save them in
// either form. Using String.fromCodePoint pins them to the precomposed form.
const NUKTA = String.fromCodePoint(0x09bc); // ◌়
const PRECOMPOSED_DDA = String.fromCodePoint(0x09dc); // ড়
const PRECOMPOSED_DDDHA = String.fromCodePoint(0x09dd); // ঢ়
const PRECOMPOSED_YYA = String.fromCodePoint(0x09df); // য়
const DECOMPOSED_DDA_RE = new RegExp(String.fromCodePoint(0x09a1) + NUKTA, "g");
const DECOMPOSED_DDDHA_RE = new RegExp(String.fromCodePoint(0x09a2) + NUKTA, "g");
const DECOMPOSED_YYA_RE = new RegExp(String.fromCodePoint(0x09af) + NUKTA, "g");

function normalizeBengali(input: string): string {
    return input
        .normalize("NFC")
        .replace(DECOMPOSED_YYA_RE, PRECOMPOSED_YYA)
        .replace(DECOMPOSED_DDA_RE, PRECOMPOSED_DDA)
        .replace(DECOMPOSED_DDDHA_RE, PRECOMPOSED_DDDHA);
}

/**
 * Convert Bangla text to Banglish (Roman phonetic) form.
 *
 * Algorithm:
 *   - Walk char-by-char. For each consonant, look ahead one char:
 *       - if halant (্): consonant has no vowel; absorb the halant.
 *       - if kar (vowel sign): emit the consonant + the kar's Roman.
 *       - otherwise: emit consonant + inherent vowel (default "o").
 *   - Apply schwa deletion at word end (configurable).
 *   - Anusvara → "ng", Visarga → "h", Chandrabindu → "n".
 *   - Bangla digits ০–৯ map to ASCII 0–9.
 *
 * @example
 *   toBanglish("কালাম")   // "kalam"
 *   toBanglish("রহমান")  // "rohman"
 *   toBanglish("জম জম পর্দা")  // "jom jom porda"
 */
export function toBanglish(input: string, options: ToBanglishOptions = {}): string {
    if (!input) return "";
    const { schwaDeletion = true, inherentVowel = INHERENT_VOWEL } = options;

    input = normalizeBengali(input);

    let out = "";
    let i = 0;

    while (i < input.length) {
        const ch = input[i];
        const next = input[i + 1];

        // Consonant
        if (ch in BN_CONSONANTS) {
            out += BN_CONSONANTS[ch];
            if (next === HALANT) {
                i += 2;
                continue;
            }
            if (next && next in BN_VOWELS_KAR) {
                out += BN_VOWELS_KAR[next];
                i += 2;
                continue;
            }
            const dropSchwa = schwaDeletion && isWordBoundary(next);
            if (!dropSchwa) {
                out += inherentVowel;
            }
            i += 1;
            continue;
        }

        // Independent vowel
        if (ch in BN_VOWELS_FULL) {
            out += BN_VOWELS_FULL[ch];
            i += 1;
            continue;
        }

        // Diacritics
        if (ch === ANUSVARA) {
            out += "ng";
            i += 1;
            continue;
        }
        if (ch === VISARGA) {
            out += "h";
            i += 1;
            continue;
        }
        if (ch === CHANDRABINDU) {
            out += "n";
            i += 1;
            continue;
        }

        // Digit
        if (ch in BN_DIGITS) {
            out += BN_DIGITS[ch];
            i += 1;
            continue;
        }

        // Stray halant or unknown — emit unchanged so spaces/punctuation survive
        out += ch;
        i += 1;
    }

    return out;
}
