// One-Line Office Joke Laugh-Off — make.fun entry by @lucky-coyote-10
// Bounty: u-pucuys-one-line-office-joke-laugh-off-6a6d93c1
// Gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters, not only
// white space. The brief also asks for a single line about office life.
//
// Draft notes (three angles considered, judged against the brief):
//  A. Quiet-room booking loop — funny, but the turn arrives late and soft.
//  B. Desk-booking app / stolen chair — solid open-plan detail, punchline
//     explains itself a little.
//  C. Headphones as a closed door, manager knocks on the shoulder — chosen.
//     It is a 2026 open-plan signal anyone recognises, the twist is visual
//     and fresh (no printer, no Monday, no generic meeting groan), and the
//     laugh lands on the final words: the shoulder knock.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Headphones on in an open-plan office is my closed door — so my manager knocks on my shoulder.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;

// Office-life anchors: the joke must sit in office life, not drift generic.
const OFFICE_ANCHORS = [
  "office",
  "manager",
  "meeting",
  "deadline",
  "cubicle",
  "desk",
  "commute",
  "headphones",
  "open-plan",
];

function graphemeLength(text: string): number {
  return [...text].length;
}

function validate(text: string): string[] {
  const problems: string[] = [];
  if (typeof text !== "string") return ["entry is not a string"];
  const trimmed = text.trim();
  if (trimmed.length === 0) problems.push("entry is empty or only white space");
  if (text !== trimmed) problems.push("entry has leading or trailing white space");
  if (/[\r\n]/.test(text)) problems.push("entry spans more than one line");
  if (/ {2,}/.test(text)) problems.push("entry contains a double space");
  const endings = (trimmed.match(/[.!?]+(?=\s|$)/g) ?? []).length;
  if (endings !== 1) {
    problems.push(`entry must be one tight joke sentence, found ${endings} sentence endings`);
  }
  const count = graphemeLength(text);
  if (count < MIN_CHARS) problems.push(`entry is ${count} chars, below the ${MIN_CHARS}-char floor`);
  if (count > MAX_CHARS) problems.push(`entry is ${count} chars, over the ${MAX_CHARS}-char gate`);
  if (!/[.!?]$/.test(trimmed)) problems.push("entry does not end with sentence punctuation");
  const lower = trimmed.toLowerCase();
  if (!OFFICE_ANCHORS.some((word) => lower.includes(word))) {
    problems.push("entry has no office-life anchor");
  }
  return problems;
}

function expectValid(text: string, label: string): void {
  const problems = validate(text);
  if (problems.length > 0) {
    throw new Error(`self-test: ${label} should be valid, got: ${problems.join("; ")}`);
  }
}

function expectInvalid(text: string, label: string): void {
  const problems = validate(text);
  if (problems.length === 0) {
    throw new Error(`self-test: ${label} should be rejected but passed`);
  }
}

function selfTest(): void {
  expectValid(ENTRY, "the chosen entry");
  expectValid("My manager scheduled a meeting to cancel the meeting.", "a short office joke");
  expectInvalid("", "empty string");
  expectInvalid("   ", "white space only");
  expectInvalid("x".repeat(MAX_CHARS + 1) + ".", "over the 200-char gate");
  expectInvalid("First line about the office.\nSecond line.", "multi-line text");
  expectInvalid("A joke about a cat asleep on a warm roof.", "off-subject text");
  expectInvalid("Office joke without an ending mark", "missing final punctuation");
  expectInvalid("  Padded office joke.  ", "padded text");
  expectInvalid("My manager  loves the office.", "double space");
  expectInvalid("The office is quiet. Too quiet, says my manager.", "two sentences");
}

function main(): void {
  selfTest();

  const problems = validate(ENTRY);
  if (problems.length > 0) {
    throw new Error(`entry failed validation: ${problems.join("; ")}`);
  }

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, "entry.txt");
  writeFileSync(outputPath, ENTRY, "utf8");

  const written = readFileSync(outputPath, "utf8");
  if (written !== ENTRY) {
    throw new Error("entry.txt read-back does not match the entry byte for byte");
  }

  console.log(ENTRY);
  console.log(`chars: ${graphemeLength(ENTRY)} (gate ${MIN_CHARS}-${MAX_CHARS})`);
  console.log(`wrote ${outputPath}`);
}

main();
