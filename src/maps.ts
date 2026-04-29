// Character mapping tables for Bangla ↔ Banglish transliteration.
//
// Convention used:
//   - "Banglish" = Roman/English phonetic spelling of Bangla words
//   - Single 'a' is treated as a visible vowel (kar া) when it follows a
//     consonant. To get the inherent vowel (no kar), users can omit 'a'.
//   - Double letters (e.g., 'aa', 'ee', 'oo') represent long vowel forms.
//   - Word-final consonants drop the inherent 'a' on the Bangla → Banglish
//     side (schwa deletion) so that "রহমান" → "rohman" not "rohomana".

// ─────────────────────────────────────────────────────────────────────────────
// Banglish → Bangla
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Consonant mapping for Banglish → Bangla. Multi-char keys come first so
 * greedy left-to-right matching prefers longer prefixes (e.g., "kh" over "k").
 */
export const BL_CONSONANTS: Array<[string, string]> = [
    // 3-char digraphs
    ["chh", "ছ"],
    // 2-char digraphs
    ["kh", "খ"],
    ["gh", "ঘ"],
    ["ch", "চ"],
    ["jh", "ঝ"],
    ["th", "থ"],
    ["dh", "ধ"],
    ["ph", "ফ"],
    ["bh", "ভ"],
    ["sh", "শ"],
    ["ng", "ং"],
    // single letters
    ["k", "ক"],
    ["g", "গ"],
    ["j", "জ"],
    ["t", "ত"],
    ["d", "দ"],
    ["n", "ন"],
    ["p", "প"],
    ["f", "ফ"],
    ["b", "ব"],
    ["m", "ম"],
    ["r", "র"],
    ["l", "ল"],
    ["s", "স"],
    ["h", "হ"],
    ["y", "য়"],
    ["w", "ও"],
    ["v", "ভ"],
    ["z", "জ"],
    ["c", "ক"],
    ["q", "ক"],
    ["x", "ক্স"],
];

/** Vowel mappings: Banglish key → [full vowel form, kar form]. */
export const BL_VOWELS: Array<[string, string, string]> = [
    // 2-char (long) — listed first for greedy match
    ["aa", "আ", "া"],
    ["ee", "ঈ", "ী"],
    ["oo", "ঊ", "ূ"],
    ["ou", "ঔ", "ৌ"],
    ["oi", "ঐ", "ৈ"],
    // single letters
    ["a", "আ", "া"],
    ["i", "ই", "ি"],
    ["u", "উ", "ু"],
    ["e", "এ", "ে"],
    ["o", "ও", "ো"],
];

// ─────────────────────────────────────────────────────────────────────────────
// Bangla → Banglish
// ─────────────────────────────────────────────────────────────────────────────

/** Bangla consonant → Roman. */
export const BN_CONSONANTS: Record<string, string> = {
    "ক": "k", "খ": "kh", "গ": "g", "ঘ": "gh", "ঙ": "ng",
    "চ": "ch", "ছ": "chh", "জ": "j", "ঝ": "jh", "ঞ": "n",
    "ট": "t", "ঠ": "th", "ড": "d", "ঢ": "dh", "ণ": "n",
    "ত": "t", "থ": "th", "দ": "d", "ধ": "dh", "ন": "n",
    "প": "p", "ফ": "ph", "ব": "b", "ভ": "bh", "ম": "m",
    "য": "j", "র": "r", "ল": "l",
    "শ": "sh", "ষ": "sh", "স": "s", "হ": "h",
    // Use explicit unicode escapes for nukta-bearing letters because Unicode
    // NFC EXCLUDES these compositions (UAX #15 §5.7), which means editors and
    // file encoders may save them in either precomposed or decomposed form.
    // Pinning to the precomposed codepoints keeps the keys single-character
    // and matchable by single-char lookahead in the algorithm.
    "ড়": "r",  // ড় (precomposed)
    "ঢ়": "rh", // ঢ় (precomposed)
    "য়": "y",  // য় (precomposed)
    "ৎ": "t",
};

/** Bangla independent vowel → Roman. */
export const BN_VOWELS_FULL: Record<string, string> = {
    "অ": "o",
    "আ": "a",
    "ই": "i",
    "ঈ": "ee",
    "উ": "u",
    "ঊ": "oo",
    "ঋ": "ri",
    "এ": "e",
    "ঐ": "oi",
    "ও": "o",
    "ঔ": "ou",
};

/** Bangla vowel sign (kar) → Roman. */
export const BN_VOWELS_KAR: Record<string, string> = {
    "া": "a",
    "ি": "i",
    "ী": "ee",
    "ু": "u",
    "ূ": "oo",
    "ৃ": "ri",
    "ে": "e",
    "ৈ": "oi",
    "ো": "o",
    "ৌ": "ou",
};

/** Bangla digit → ASCII digit. */
export const BN_DIGITS: Record<string, string> = {
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
};

export const HALANT = "্";
export const ANUSVARA = "ং";
export const VISARGA = "ঃ";
export const CHANDRABINDU = "ঁ";

/** Default Roman string emitted for inherent vowel (when no kar/halant follows). */
export const INHERENT_VOWEL = "o";
