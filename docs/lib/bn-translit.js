// src/maps.ts
var BL_CONSONANTS = [
  ["chh", "ছ"],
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
  ["x", "ক্স"]
];
var BL_VOWELS = [
  ["aa", "আ", "া"],
  ["ee", "ঈ", "ী"],
  ["oo", "ঊ", "ূ"],
  ["ou", "ঔ", "ৌ"],
  ["oi", "ঐ", "ৈ"],
  ["a", "আ", "া"],
  ["i", "ই", "ি"],
  ["u", "উ", "ু"],
  ["e", "এ", "ে"],
  ["o", "ও", "ো"]
];
var BN_CONSONANTS = {
  "ক": "k",
  "খ": "kh",
  "গ": "g",
  "ঘ": "gh",
  "ঙ": "ng",
  "চ": "ch",
  "ছ": "chh",
  "জ": "j",
  "ঝ": "jh",
  "ঞ": "n",
  "ট": "t",
  "ঠ": "th",
  "ড": "d",
  "ঢ": "dh",
  "ণ": "n",
  "ত": "t",
  "থ": "th",
  "দ": "d",
  "ধ": "dh",
  "ন": "n",
  "প": "p",
  "ফ": "ph",
  "ব": "b",
  "ভ": "bh",
  "ম": "m",
  "য": "j",
  "র": "r",
  "ল": "l",
  "শ": "sh",
  "ষ": "sh",
  "স": "s",
  "হ": "h",
  "ড়": "r",
  "ঢ়": "rh",
  "য়": "y",
  "ৎ": "t"
};
var BN_VOWELS_FULL = {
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
  "ঔ": "ou"
};
var BN_VOWELS_KAR = {
  "া": "a",
  "ি": "i",
  "ী": "ee",
  "ু": "u",
  "ূ": "oo",
  "ৃ": "ri",
  "ে": "e",
  "ৈ": "oi",
  "ো": "o",
  "ৌ": "ou"
};
var BN_DIGITS = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9"
};
var HALANT = "্";
var ANUSVARA = "ং";
var VISARGA = "ঃ";
var CHANDRABINDU = "ঁ";
var INHERENT_VOWEL = "o";

// src/toBangla.ts
var isAsciiLetter = (c) => /^[a-z]$/.test(c);
var DIACRITICS = new Set(["ং", "ঃ", "ঁ"]);
function toBangla(input) {
  if (!input)
    return "";
  const lower = input.toLowerCase();
  let out = "";
  let i = 0;
  let prevWasConsonant = false;
  let prevConsonantKey = null;
  while (i < lower.length) {
    let matched = false;
    for (const [key, val] of BL_CONSONANTS) {
      if (lower.startsWith(key, i)) {
        const isDiacritic = DIACRITICS.has(val);
        if (prevWasConsonant && !isDiacritic && prevConsonantKey !== null && prevConsonantKey === key) {
          out += "্";
        }
        out += val;
        prevWasConsonant = !isDiacritic;
        prevConsonantKey = isDiacritic ? null : key;
        i += key.length;
        matched = true;
        break;
      }
    }
    if (matched)
      continue;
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
    if (matched)
      continue;
    out += lower[i];
    if (!isAsciiLetter(lower[i])) {
      prevWasConsonant = false;
      prevConsonantKey = null;
    }
    i++;
  }
  return out;
}
// src/toBanglish.ts
var isWordBoundary = (ch) => ch === undefined || /\s|[.,!?;:'"()/\-_–—]/.test(ch);
var NUKTA = String.fromCodePoint(2492);
var PRECOMPOSED_DDA = String.fromCodePoint(2524);
var PRECOMPOSED_DDDHA = String.fromCodePoint(2525);
var PRECOMPOSED_YYA = String.fromCodePoint(2527);
var DECOMPOSED_DDA_RE = new RegExp(String.fromCodePoint(2465) + NUKTA, "g");
var DECOMPOSED_DDDHA_RE = new RegExp(String.fromCodePoint(2466) + NUKTA, "g");
var DECOMPOSED_YYA_RE = new RegExp(String.fromCodePoint(2479) + NUKTA, "g");
function normalizeBengali(input) {
  return input.normalize("NFC").replace(DECOMPOSED_YYA_RE, PRECOMPOSED_YYA).replace(DECOMPOSED_DDA_RE, PRECOMPOSED_DDA).replace(DECOMPOSED_DDDHA_RE, PRECOMPOSED_DDDHA);
}
function toBanglish(input, options = {}) {
  if (!input)
    return "";
  const { schwaDeletion = true, inherentVowel = INHERENT_VOWEL } = options;
  input = normalizeBengali(input);
  let out = "";
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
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
    if (ch in BN_VOWELS_FULL) {
      out += BN_VOWELS_FULL[ch];
      i += 1;
      continue;
    }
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
    if (ch in BN_DIGITS) {
      out += BN_DIGITS[ch];
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}
// src/slugify.ts
var NON_SLUG = /[^a-z0-9]+/gi;
function slugify(input, options = {}) {
  if (!input)
    return "";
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
  if (lowercase)
    text = text.toLowerCase();
  text = text.replace(NON_SLUG, separator);
  const sepRe = new RegExp(`^${escapeRegex(separator)}+|${escapeRegex(separator)}+$`, "g");
  text = text.replace(sepRe, "");
  if (maxLength && text.length > maxLength) {
    const truncated = text.slice(0, maxLength);
    const lastSep = truncated.lastIndexOf(separator);
    text = lastSep > 0 ? truncated.slice(0, lastSep) : truncated;
  }
  return text;
}
var escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// src/searchPattern.ts
var REGEX_SPECIAL = /[.*+?^${}()|[\]\\]/g;
var escapeRegex2 = (s) => s.replace(REGEX_SPECIAL, "\\$&");
function searchPattern(input) {
  const trimmed = input.trim();
  if (!trimmed)
    return "";
  const patterns = new Set;
  patterns.add(escapeRegex2(trimmed));
  if (/[a-zA-Z]/.test(trimmed)) {
    const bangla = toBangla(trimmed);
    if (bangla && bangla !== trimmed)
      patterns.add(escapeRegex2(bangla));
  }
  if (/[ঀ-৿]/.test(trimmed)) {
    const banglish = toBanglish(trimmed, { schwaDeletion: false });
    if (banglish && banglish !== trimmed)
      patterns.add(escapeRegex2(banglish));
    const banglishLean = toBanglish(trimmed, { schwaDeletion: true });
    if (banglishLean && banglishLean !== trimmed)
      patterns.add(escapeRegex2(banglishLean));
  }
  return Array.from(patterns).join("|");
}
export {
  toBanglish,
  toBangla,
  slugify,
  searchPattern
};
