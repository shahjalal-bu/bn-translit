# bn-translit

> Bidirectional **Bangla ↔ Banglish** transliteration with slug & search helpers.
> Type "kalam" → match "কালাম". Convert "কালাম বেডিং" → slug `kalam-beding`.

[![npm version](https://img.shields.io/npm/v/bn-translit)](https://www.npmjs.com/package/bn-translit)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/types-included-blue)](#)

A small, dependency-free TypeScript library that handles two complementary
problems Bangla apps run into:

1. **Search** — users type Banglish (Roman) but data is stored in Bangla.
   Use `toBangla()` or `searchPattern()` to make `kalam` match `কালাম`.
2. **SEO & URL slugs** — content is in Bangla but URLs need ASCII.
   Use `toBanglish()` or `slugify()` to turn `জম জম পর্দা` into `jom-jom-porda`.

---

## Install

```bash
npm install bn-translit
# or
bun add bn-translit
# or
pnpm add bn-translit
```

Works in Node ≥ 18, Bun, Deno, modern browsers, and React Native.
Zero runtime dependencies, ships with full TypeScript types.

---

## Quick start

```ts
import { toBangla, toBanglish, slugify, searchPattern } from "bn-translit";

toBangla("kalam");                 // "কালাম"
toBangla("abdul khan");            // "আবদুল খান"

toBanglish("কালাম");                // "kalam"
toBanglish("জম জম পর্দা");          // "jom jom porda"

slugify("জম জম পর্দা, ফেনী");        // "jom-jom-porda-fheni"
slugify("Md. Shahjalal Khan");     // "md-shahjalal-khan"

searchPattern("kalam");            // "kalam|কালাম"  (regex-ready)
```

---

## Why?

If you've ever built a Bangla CRM, e-commerce, or POS, you've hit this:

- The database stores `name: "কালাম বেডিং"`.
- Users on phones type **`kalam`**, expecting it to match.
- A naive `WHERE name LIKE '%kalam%'` returns nothing.

The fix is to transliterate the search query on the way in, or pre-compute a
Banglish version of every record. This library gives you tools for both.

For the reverse direction — content in Bangla, URLs in ASCII — `toBanglish` /
`slugify` produce stable, search-engine-friendly slugs.

---

## API

### `toBangla(input)`

Convert Banglish (Roman phonetic) text to Bangla.

| Input    | Output     |
| -------- | ---------- |
| `kalam`  | `কালাম`     |
| `khan`   | `খান`      |
| `abdul`  | `আবদুল`     |
| `Rahman` | `রাহমান`     |
| `chador` | `চাদর`      |

**Conventions:**

- Single `a` after a consonant becomes the visible vowel sign `া`.
  Use no vowel for the inherent (silent) "অ" sound.
- Two consecutive consonants insert halant `্` (e.g., `abdul` → `আব্দুল`).
- Digits, spaces, punctuation pass through unchanged.

### `toBanglish(input, options?)`

Convert Bangla text to Banglish.

```ts
toBanglish("কালাম");                            // "kalam"
toBanglish("রহমান");                           // "rohman"  (schwa deleted)
toBanglish("রহমান", { schwaDeletion: false });  // "rohomana"
toBanglish("কালাম", { inherentVowel: "a" });    // "kalam"
```

**Options:**

| Option           | Type      | Default | Description                                                                                          |
| ---------------- | --------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `schwaDeletion`  | `boolean` | `true`  | Drop the inherent vowel from word-final consonants. Yields `rohman` instead of `rohomana`.            |
| `inherentVowel`  | `string`  | `"o"`   | Roman letter for the inherent vowel of a bare consonant. Common alternatives: `"a"`.                  |

### `slugify(input, options?)`

Build a URL-safe slug. Internally calls `toBanglish` then strips non-ASCII.

```ts
slugify("জম জম পর্দা");                        // "jom-jom-porda"
slugify("Naïve café résumé");                  // "naive-cafe-resume"
slugify("hello world", { separator: "_" });    // "hello_world"
slugify("a b c d e f", { maxLength: 5 });      // "a-b-c"  (truncated at last separator)
```

**Options** (extends `ToBanglishOptions`):

| Option            | Type      | Default | Description                                                       |
| ----------------- | --------- | ------- | ----------------------------------------------------------------- |
| `separator`       | `string`  | `"-"`   | Joiner between words.                                             |
| `lowercase`       | `boolean` | `true`  | Lowercase the result.                                             |
| `stripDiacritics` | `boolean` | `true`  | Remove combining marks (NFD-normalize and strip).                 |
| `maxLength`       | `number`  | —       | Truncate at the last separator before this length.                |

### `searchPattern(input)`

Returns a regex-pattern **string** that matches the input AND its
transliteration. Suitable for `new RegExp(...)` or MongoDB `$regex`.

```ts
searchPattern("kalam");   // "kalam|কালাম"
searchPattern("কালাম");   // "কালাম|kalam|kalam"   (deduped)
searchPattern("0170");    // "0170"                (no transliteration for digits)
searchPattern("");        // ""
```

Special regex characters in the input are escaped, so user input like
`"test.com"` produces `"test\\.com|..."` rather than matching any character
where the dot was.

---

## Use cases

### 1. Server-side search (MongoDB)

```ts
import { searchPattern } from "bn-translit";

router.get("/customers", async (req, res) => {
  const q = req.query.q as string;
  const pattern = searchPattern(q);
  const filter = pattern
    ? {
        $or: [
          { name: { $regex: pattern, $options: "i" } },
          { organizationName: { $regex: pattern, $options: "i" } },
        ],
      }
    : {};
  res.json(await Customer.find(filter).limit(50));
});
```

Now both **"kalam"** (typed by mobile users) and **"কালাম"** (typed by
desktop users with a Bangla keyboard) hit the same record.

### 2. Storing a Banglish copy for full-text indexing

```ts
import { toBanglish } from "bn-translit";

CustomerSchema.pre("save", function () {
  this.banglishName = toBanglish(this.name);
});

// then index { banglishName: 1 } and search the user's English query
// against banglishName directly — no regex tricks needed.
```

### 3. SEO-friendly URLs

```ts
import { slugify } from "bn-translit";

const article = {
  title: "জম জম পর্দা — এক বছরের অভিজ্ঞতা",
  slug: slugify("জম জম পর্দা — এক বছরের অভিজ্ঞতা"),
  // → "jom-jom-porda-ek-bochorer-obhigjota"
};
```

### 4. React Native search input

```tsx
import { searchPattern } from "bn-translit";

function CustomerList() {
  const [q, setQ] = useState("");
  const { data } = useQuery({
    queryKey: ["customers", q],
    queryFn: () => api.get("/customers", { params: { search: q } }),
  });
  return <TextInput value={q} onChangeText={setQ} placeholder="নাম খুঁজুন / Search by name..." />;
}
```

(If your backend already uses `bn-translit` server-side, the client just
forwards the raw input — no extra logic needed.)

---

## Conventions & limitations

- This is a **phonetic, heuristic** transliteration — not a linguistically
  exact one. Bangla orthography has many irregular spellings (silent letters,
  conjunct preferences) that no rule-based system handles perfectly.
- The mapping is **lossy in both directions**:
  - Banglish→Bangla cannot distinguish `স`/`শ`/`ষ` (all from `s`/`sh`).
  - Bangla→Banglish cannot perfectly recover `ত` vs `ট` (both `t`).
- The library is biased toward **search and slug usefulness**, not authentic
  spelling. If you need precise transliteration (e.g., academic papers),
  use a linguistically-aware tool.
- Schwa deletion is heuristic (word-final only). Real Bangla applies it more
  broadly in the middle of words too; that requires a pronunciation
  dictionary.

---

## Building & testing

```bash
npm install
npm test       # node:test runner with tsx loader
npm run build  # tsc → dist/
```

The package builds to CommonJS (`dist/index.js`) with `.d.ts` types.

---

## Comparison with similar packages

- **`bangla-to-banglish`** — covers only one direction. This library does both
  and adds slug + search-pattern helpers.
- **Avro Phonetic** keyboard — a typing system, not a programmatic API. The
  conventions here are inspired by Avro but tuned for search/slug use.

---

## Contributing

Issues and PRs welcome. Please include test cases that demonstrate the
expected behavior — character mappings can be opinionated, so context helps.

## License

MIT — see [LICENSE](./LICENSE).
