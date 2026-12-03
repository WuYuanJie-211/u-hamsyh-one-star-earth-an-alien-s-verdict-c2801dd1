import { writeFileSync, readFileSync, chmodSync, mkdirSync, statSync } from "node:fs";

const ENTRY =
  "They paved paradise for 14,000 Walmarts, turned arguing in the comments into a national sport, and still haven't invented teleportation. One star — my saucer got towed in New Jersey and the clerk asked for my ZIP code.";

function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function main(): void {
  const text = ENTRY.trim();
  if (text.length === 0) throw new Error("entry must not be empty");
  // Must be valid UTF-8: round-trip through a Buffer and compare.
  const encoded = Buffer.from(text, "utf8");
  if (encoded.toString("utf8") !== text) throw new Error("entry is not valid UTF-8");
  if (countSentences(text) > 2) throw new Error("entry must be no more than two sentences");
  if (/[\r\n]/.test(text)) throw new Error("entry must be a single line of text");

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", text, "utf8");
  chmodSync("/output/entry.txt", 0o644);

  const mode = statSync("/output/entry.txt").mode & 0o777;
  if (mode !== 0o644) throw new Error(`expected mode 0644, got ${mode.toString(8)}`);
  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== text) throw new Error("read-back content does not match entry");
  console.log(`wrote /output/entry.txt (${text.length} chars, ${countSentences(text)} sentences)`);
}

main();
