// News in One Image — "Sum up 6 December's world news in one image" (make.fun).
// This entry's program (Node 22, standard library only). It writes the image
// this repository holds, entry.png, to the output directory the grader gives
// it, and otherwise does nothing: the image is a fixed front page for Sunday
// 6 December 2026, so both runs of this program write the same bytes.
//
// Run it locally the way the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and entry.png appears in out/.
//
// ---- This entry's own code: the day it sums up ----

/** The day, the stories and the picture this entry sums up. */
export interface NewsDay {
  /** The day the image sums up, in words, as the image itself names it. */
  day: string;
  /** The seven stories the front page carries, in the order it shows them. */
  stories: string[];
  /** The three short items in the "Also today" strip at the foot of the page. */
  alsoToday: string[];
}

/** Sunday 6 December 2026, the day this entry is about. */
export function newsDay(): NewsDay {
  return {
    day: 'Sunday, 6 December 2026',
    stories: [
      'Gaza — Israel says it has killed Hamas’s military chief in Gaza',
      'USA — Army executes Fort Hood gunman Nidal Hasan by firing squad',
      'Strait of Hormuz — Iran says five tankers on fire; Houthi drone shot down',
      'Pakistan — Attack on the Reko Diq mine kills hostages',
      'Ukraine — Russian strikes kill 12; CIA says peace is unlikely before spring 2027',
      'Technology — OpenAI and Anthropic warn AI models found flaws in internet encryption',
      'Australia — Under-16 social media ban hits 1.5 million accounts',
    ],
    alsoToday: [
      'China — 26 killed in a highway tunnel fire in Fujian',
      'Markets — Bitcoin falls below $42,000 for the first time in three years',
      'Sport — Isack Hadjar takes a maiden F1 pole at the Abu Dhabi finale',
    ],
  };
}

import { closeSync, copyFileSync, existsSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const picture = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const outFile = join(outDir, 'entry.png');

if (!existsSync(picture)) {
  console.error(`main.ts: entry.png is missing from ${here}`);
  process.exit(1);
}

// The day this entry sums up, named here so the program and the picture
// agree with each other; the picture itself carries the same date.
const day = newsDay();
if (day.stories.length !== 7) {
  console.error(`main.ts: expected 7 stories for ${day.day}, found ${day.stories.length}`);
  process.exit(1);
}

copyFileSync(picture, outFile);

// The gate's limits for this bounty, checked here so a local run warns
// before anything is submitted: at most 1 MiB and at most 1024 by 1024 pixels.
const bytes = statSync(outFile).size;
const size = readPngSize(outFile);
const problems: string[] = [];
if (bytes > 1048576) problems.push(`entry.png is ${bytes.toLocaleString('en-US')} bytes (max 1,048,576)`);
if (size === null) problems.push('entry.png is not a PNG whose size can be read from its header');
else if (size.width > 1024 || size.height > 1024) {
  problems.push(`entry.png is ${size.width}x${size.height} pixels (max 1024x1024)`);
}
if (problems.length > 0) {
  for (const line of problems) console.error(`main.ts: ${line}`);
  process.exit(1);
}

/** Width and height from a PNG file's IHDR chunk, or null if it is not a PNG. */
function readPngSize(file: string): { width: number; height: number } | null {
  const fd = openSync(file, 'r');
  try {
    const head = Buffer.alloc(24);
    if (readSync(fd, head, 0, 24, 0) < 24) return null;
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (!signature.every((v, i) => head[i] === v)) return null;
    if (head.toString('ascii', 12, 16) !== 'IHDR') return null;
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  } finally {
    closeSync(fd);
  }
}
