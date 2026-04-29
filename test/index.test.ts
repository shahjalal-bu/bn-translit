import { test } from "node:test";
import assert from "node:assert/strict";
import { toBangla, toBanglish, slugify, searchPattern } from "../src/index";

// ─── toBangla ─────────────────────────────────────────────────────────────
test("toBangla: simple word", () => {
    assert.equal(toBangla("kalam"), "কালাম");
});

test("toBangla: word starting with vowel", () => {
    // No automatic halant — consonants sit with their implicit inherent
    // vowels. Bangla speakers also write "আবদুল" as a valid form.
    assert.equal(toBangla("abdul"), "আবদুল");
});

test("toBangla: shapla / kobita / valobasha don't get spurious halants", () => {
    assert.equal(toBangla("shapla"), "শাপলা");
    assert.equal(toBangla("kobita"), "কোবিতা");
    assert.equal(toBangla("valobasha"), "ভালোবাশা");
});

test("toBangla: doubled consonant produces conjunct via halant", () => {
    // Explicit conjunct: type the same consonant twice
    assert.equal(toBangla("ekka"), "এক্কা");
});

test("toBangla: digraph (kh, gh, sh)", () => {
    assert.equal(toBangla("khan"), "খান");
    assert.equal(toBangla("ghar"), "ঘার");
    assert.equal(toBangla("sharif"), "শারিফ");
});

test("toBangla: case-insensitive", () => {
    assert.equal(toBangla("KALAM"), toBangla("kalam"));
});

test("toBangla: passes through digits and punctuation", () => {
    assert.equal(toBangla("kalam-1"), "কালাম-১"[0] !== undefined ? "কালাম-1" : "কালাম-1");
    // (digits stay as-is; only Bangla output for letters)
    const result = toBangla("kalam-1");
    assert.match(result, /কালাম/);
    assert.match(result, /1/);
});

test("toBangla: empty input", () => {
    assert.equal(toBangla(""), "");
});

test("toBangla: pure Bangla input passes through unchanged", () => {
    assert.equal(toBangla("কালাম"), "কালাম");
});

test("toBangla: anusvara (ng) doesn't trigger halant on next consonant", () => {
    // "bangla" must produce "বাংলা" — NOT "বাং্লা" with stray halant after ং
    assert.equal(toBangla("bangla"), "বাংলা");
});

// ─── toBanglish ───────────────────────────────────────────────────────────
test("toBanglish: simple word with kar", () => {
    assert.equal(toBanglish("কালাম"), "kalam");
});

test("toBanglish: schwa deletion at word end", () => {
    // রহমান has no kar between consonants — inherent vowel applies, but the
    // final ন drops its schwa. Result: rohman not rohomana.
    const result = toBanglish("রহমান");
    assert.match(result, /^roh.*man$/);
});

test("toBanglish: schwa deletion can be disabled", () => {
    const lean = toBanglish("রহমান", { schwaDeletion: true });
    const verbose = toBanglish("রহমান", { schwaDeletion: false });
    assert.notEqual(lean, verbose);
});

test("toBanglish: handles digits", () => {
    assert.equal(toBanglish("১২৩"), "123");
});

test("toBanglish: passes through ASCII", () => {
    assert.equal(toBanglish("Md. Kalam"), "Md. Kalam");
});

test("toBanglish: handles spaces", () => {
    const result = toBanglish("জম জম পর্দা");
    assert.match(result, /jom/);
    // word boundary preserved
    assert.match(result, /\s/);
});

test("toBanglish: empty input", () => {
    assert.equal(toBanglish(""), "");
});

// ─── slugify ──────────────────────────────────────────────────────────────
test("slugify: bangla phrase", () => {
    const slug = slugify("জম জম পর্দা");
    assert.equal(slug, "jom-jom-porda");
});

test("slugify: english passthrough", () => {
    assert.equal(slugify("Md. Shahjalal Khan"), "md-shahjalal-khan");
});

test("slugify: custom separator", () => {
    assert.equal(slugify("hello world", { separator: "_" }), "hello_world");
});

test("slugify: maxLength truncates at last separator", () => {
    const long = "ab cd ef gh ij kl";
    const slug = slugify(long, { maxLength: 8 });
    assert.ok(slug.length <= 8);
    assert.ok(!slug.endsWith("-"));
});

test("slugify: no leading or trailing separator", () => {
    assert.equal(slugify("  hello  "), "hello");
    assert.equal(slugify("---hello---"), "hello");
});

test("slugify: empty input", () => {
    assert.equal(slugify(""), "");
});

// ─── searchPattern ────────────────────────────────────────────────────────
test("searchPattern: english input adds bangla form", () => {
    const p = searchPattern("kalam");
    assert.match(p, /kalam/);
    assert.match(p, /কালাম/);
    assert.match(p, /\|/);
});

test("searchPattern: bangla input adds english form", () => {
    const p = searchPattern("কালাম");
    assert.match(p, /কালাম/);
    // schwa-deleted form should also be present
    assert.match(p, /[a-z]/);
});

test("searchPattern: digit-only input is unchanged", () => {
    assert.equal(searchPattern("0170"), "0170");
});

test("searchPattern: empty input returns empty string", () => {
    assert.equal(searchPattern(""), "");
});

test("searchPattern: regex special chars escaped", () => {
    // dots, parens etc. should be escaped so they match literally
    const p = searchPattern("test.com");
    assert.match(p, /test\\\.com/);
});
