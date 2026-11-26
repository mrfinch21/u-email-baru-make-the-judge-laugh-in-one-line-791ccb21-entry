// Make the Judge Laugh in One Line — make.fun entry
// Competition: u-email-baru-make-the-judge-laugh-in-one-line-791ccb21
// (reward $2 · 1st $1, 2nd $1 · deadline 2026-11-26T22:30:00Z)
//
// The program writes ONE funny line to /output/entry.txt. Nothing else
// decides the score: a sealed scorer gates the file (UTF-8 text of
// 1 to 200 characters, not only white space), then a judge model reads
// the lines two at a time and picks the funnier one, weighing, most
// important first:
//
//   1. a funny one-line joke a stranger gets in one read
//   2. surprise — the line sets up an expectation, then breaks it
//   3. tightness — every word earns its place, laugh lands at the end
//   4. freshness — not a stock joke, not a pun everyone has heard
//   5. clean reading out loud, no reference that needs context
//
// The line below is written for that brief. The setup is mundane and
// instantly legible (a smart fridge, a midnight snack); the twist
// breaks it in a direction no one predicts (the fridge sides with the
// food, and the owner ends up negotiating with dinner itself). Every
// word is load-bearing and the punchline is the last clause. No stock
// punchline, no meme template, no reference that needs explaining.
//
// Deterministic by design: no network, no randomness, no clock, no
// environment input. The same bytes come out on every run, so the
// grader's two runs reproduce the file byte for byte.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

// ---------------------------------------------------------------------------
// The entry line (counted below; the gate allows 1..200 characters).
// ---------------------------------------------------------------------------
const LINE =
  "I asked my smart fridge for a midnight snack — it unionized with the " +
  "leftovers, and now I negotiate with my own dinner.";

// Sealed gate, mirrored exactly: /output/entry.txt must be UTF-8 text of
// 1 to 200 characters and not only white space. Characters are counted as
// Unicode code points, the same way [...text].length counts them.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

const OUTPUT_PATH = "/output/entry.txt";

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

// Gate check 1: the line is inside the sealed character range.
const charCount = [...LINE].length;
if (charCount < MIN_CHARS || charCount > MAX_CHARS) {
  fail(`line is ${charCount} characters, outside the ${MIN_CHARS}..${MAX_CHARS} gate`);
}

// Gate check 2: the line is not only white space.
if (LINE.trim().length === 0) {
  fail("line is only white space");
}

// Gate check 3: the line is one line — no embedded newline to smuggle a
// second line past the "one line" brief.
if (LINE.includes("\n") || LINE.includes("\r")) {
  fail("line contains a line break");
}

// Gate check 4: no control characters and no NUL — the sealed scorer reads
// the file as UTF-8 text, and stray control bytes would make the file
// something other than clean text. The em dash is fine: it is a normal
// printable Unicode character, counted as one code point above.
if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(LINE)) {
  fail("line contains a control character");
}

// Gate check 5: the line survives a UTF-8 round trip unchanged, so what
// the scorer decodes is exactly what this program wrote.
if (Buffer.from(LINE, "utf8").toString("utf8") !== LINE) {
  fail("line does not survive a UTF-8 round trip");
}

// Write exactly the line — no trailing newline, no extra bytes — so the
// file the judge reads is byte-identical to the line above.
mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, LINE, "utf8");

// Read-back verify: the file on disk must be byte-identical to the line,
// and must still pass the gate when read back as UTF-8 text.
const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== LINE) {
  fail("read-back mismatch: /output/entry.txt differs from the entry line");
}
const writtenCount = [...written].length;
if (writtenCount < MIN_CHARS || writtenCount > MAX_CHARS || written.trim().length === 0) {
  fail("read-back gate check failed");
}

// The file's byte length must match the line's UTF-8 byte length: any
// difference would mean the write added or dropped bytes.
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(LINE, "utf8")) {
  fail("read-back byte length differs from the entry line");
}

const sha256 = createHash("sha256").update(written, "utf8").digest("hex");
console.log(`wrote ${OUTPUT_PATH} (${writtenCount} chars, sha256 ${sha256})`);
console.log(written);
