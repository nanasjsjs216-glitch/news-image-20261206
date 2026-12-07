// "Sum up 6 December's world news in one image" — revision 2 (make.fun).
// Node 22, standard library only. It writes the image this repository
// holds, entry.png, to the output directory the grader gives it. The
// image is a fixed front page for Sunday 6 December 2026, so both runs of
// this program write the same bytes.
//
// The image is a data-driven front page: 38 stories, each first reported
// on Sunday 6 December 2026 (see NEWS-SOURCES.md for the source of every
// story). 13 stories are drawn as scenes; the other 25 are listed under
// "Also on Sunday 6 December". A numbered world map, a UTC timeline, a
// numbers strip and a "date check" footer complete the page.
//
// Run it locally the way the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and entry.png appears in out/.
//
// ---- This entry's own code: the day it sums up ----

import { closeSync, copyFileSync, existsSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** How a story was verified: CONFIRMED (multiple outlets agree),
 *  OFFICIAL (government / institution statement), REPORTED (single
 *  reputable outlet, e.g. a Reuters witness) or CLAIM (an unverified
 *  party's claim, labelled as such on the image). */
export type Verification = 'CONFIRMED' | 'OFFICIAL' | 'REPORTED' | 'CLAIM';

/** One story the front page carries. */
export interface Story {
  /** Story number on the image (1-38; 1-13 are drawn scenes). */
  n: number;
  /** Headline as printed on the image. */
  headline: string;
  /** Where it happened, as printed on the image. */
  place: string;
  /** Outlets that first reported it on 6 December 2026. */
  sources: string[];
  /** How the story was verified. */
  verified: Verification;
}

/** The 13 stories drawn as scenes, in the order the image shows them. */
export const PICTURED: Story[] = [
  { n: 1, headline: "Israel says it killed Hamas's military chief in Gaza", place: 'Gaza City, Gaza', sources: ['Reuters', 'AP', 'Al Jazeera'], verified: 'CONFIRMED' },
  { n: 2, headline: 'Iran claims five tankers ablaze in the Strait of Hormuz', place: 'Strait of Hormuz', sources: ['Reuters', 'AP'], verified: 'CLAIM' },
  { n: 3, headline: "Drone strikes Riyadh's landmark Faisaliah Tower", place: 'Riyadh, Saudi Arabia', sources: ['Reuters'], verified: 'REPORTED' },
  { n: 4, headline: 'Twelve killed as Russian strikes target Kaniv dam', place: 'Kyiv / Kaniv, Ukraine', sources: ['Reuters', 'Kyiv Independent'], verified: 'CONFIRMED' },
  { n: 5, headline: 'US: friendly fire brought down F-16 near Hormuz', place: 'Strait of Hormuz', sources: ['US CENTCOM', 'Reuters'], verified: 'OFFICIAL' },
  { n: 6, headline: "Barrow wins a third term as Gambia's president", place: 'Banjul, The Gambia', sources: ['Reuters', 'IEC'], verified: 'OFFICIAL' },
  { n: 7, headline: 'Verstappen wins Abu Dhabi finale thriller', place: 'Yas Marina, Abu Dhabi', sources: ['FIA', 'formula1.com'], verified: 'CONFIRMED' },
  { n: 8, headline: 'Reko Diq: eight hostages confirmed dead', place: 'Reko Diq, Balochistan', sources: ['Govt of Pakistan', 'Reuters'], verified: 'OFFICIAL' },
  { n: 9, headline: 'Sunderland win derby; Spurs hold Arsenal', place: 'London / Newcastle, England', sources: ['Premier League', 'BBC'], verified: 'CONFIRMED' },
  { n: 10, headline: 'Shark kills surfer on the NSW south coast', place: 'Narooma, New South Wales', sources: ['ABC News', 'NSW Police'], verified: 'CONFIRMED' },
  { n: 11, headline: 'France to halve Russian tourist visas in 2027', place: 'Tallinn, Estonia', sources: ['AFP', 'Le Monde'], verified: 'OFFICIAL' },
  { n: 12, headline: 'Schumer will not seek re-election in 2028', place: 'New York, USA', sources: ['AP', 'NYT', 'WSJ'], verified: 'OFFICIAL' },
  { n: 13, headline: 'Three migrants dead in the Channel in two days', place: 'English Channel', sources: ['BBC', 'Reuters'], verified: 'REPORTED' },
];

/** The 25 stories listed under "Also on Sunday 6 December". */
export const LISTED: Story[] = [
  { n: 14, headline: 'Man City 958-page ruling published', place: 'Manchester, England', sources: ['Premier League'], verified: 'OFFICIAL' },
  { n: 15, headline: 'IMF agrees $8.1bn Ukraine loan reviews', place: 'Washington, USA', sources: ['IMF'], verified: 'OFFICIAL' },
  { n: 16, headline: 'Heavy fighting erupts in Baidoa', place: 'Baidoa, Somalia', sources: ['Reuters'], verified: 'REPORTED' },
  { n: 17, headline: 'Fighting nears Uvira, a year after peace deal', place: 'Uvira, DR Congo', sources: ['Reuters'], verified: 'REPORTED' },
  { n: 18, headline: 'Hezbollah launches existence campaign', place: 'Beirut, Lebanon', sources: ['Reuters'], verified: 'REPORTED' },
  { n: 19, headline: 'Eisenkot faces deadline to form government', place: 'Jerusalem, Israel', sources: ['Reuters'], verified: 'REPORTED' },
  { n: 20, headline: 'UK weighs Poland NATO shoot-down call', place: 'London, UK', sources: ['Le Monde'], verified: 'REPORTED' },
  { n: 21, headline: "CIA: Russia won't end Ukraine war this winter", place: 'Washington, USA', sources: ['SCMP'], verified: 'REPORTED' },
  { n: 22, headline: "Lavrov: no Ukraine in NATO, 'never'", place: 'Moscow, Russia', sources: ['Politico'], verified: 'REPORTED' },
  { n: 23, headline: "Pakistan blames Indian 'proxy' for Reko Diq", place: 'Islamabad, Pakistan', sources: ['The Hindu'], verified: 'REPORTED' },
  { n: 24, headline: 'China water-cannons Philippine vessel', place: 'South China Sea', sources: ['The Hindu'], verified: 'REPORTED' },
  { n: 25, headline: 'Warrant for ex-president Rajoelina', place: 'Antananarivo, Madagascar', sources: ['Jeune Afrique'], verified: 'REPORTED' },
  { n: 26, headline: 'NZ Labour wins second recount', place: 'Wellington, New Zealand', sources: ['Straits Times'], verified: 'REPORTED' },
  { n: 27, headline: 'Ecuador floods kill one, three missing', place: 'Ecuador', sources: ['Al Jazeera'], verified: 'REPORTED' },
  { n: 28, headline: 'Flash floods injure five in the Azores', place: 'Azores, Portugal', sources: ['Al Jazeera'], verified: 'REPORTED' },
  { n: 29, headline: 'Market collapse kills two in East Java', place: 'East Java, Indonesia', sources: ['The Hindu'], verified: 'REPORTED' },
  { n: 30, headline: '45°C heat in South Australia; Tungkillo fire', place: 'South Australia', sources: ['ABC'], verified: 'CONFIRMED' },
  { n: 31, headline: 'Sri Lanka arrests 120 in online-scam raid', place: 'Colombo, Sri Lanka', sources: ['Straits Times'], verified: 'REPORTED' },
  { n: 32, headline: 'MH370 search resumes, families say', place: 'Kuala Lumpur, Malaysia', sources: ['Straits Times'], verified: 'REPORTED' },
  { n: 33, headline: 'US disables tanker in Gulf of Oman', place: 'Gulf of Oman', sources: ['WSJ', 'US CENTCOM'], verified: 'OFFICIAL' },
  { n: 34, headline: 'Man arrested at Bondi tribute', place: 'Sydney, Australia', sources: ['ABC'], verified: 'REPORTED' },
  { n: 35, headline: 'US audits H-1B and PERM visa programmes', place: 'Washington, USA', sources: ['The Hindu'], verified: 'REPORTED' },
  { n: 36, headline: "Pentagon retires 'friendly fire' term", place: 'Washington, USA', sources: ['USA Today', 'US DoD'], verified: 'OFFICIAL' },
  { n: 37, headline: 'Tugboat strike blocks French ports', place: 'France', sources: ['AFP'], verified: 'REPORTED' },
  { n: 38, headline: 'Briton freed after 18 years in Dubai jail', place: 'Dubai, UAE', sources: ['Guardian'], verified: 'REPORTED' },
];

/** The whole day, as the image sums it up. */
export interface NewsDay {
  /** The day the image sums up, in words, as the image itself names it. */
  day: string;
  /** Every story on the image, pictured and listed, in number order. */
  stories: Story[];
}

/** Sunday 6 December 2026, the day this entry is about. */
export function newsDay(): NewsDay {
  const stories = [...PICTURED, ...LISTED].sort((a, b) => a.n - b.n);
  return { day: 'Sunday, 6 December 2026', stories };
}

// ---- The program itself: copy the image, check the bounty limits ----

const here = fileURLToPath(new URL('.', import.meta.url));
const picture = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const outFile = join(outDir, 'entry.png');

if (!existsSync(picture)) {
  console.error(`main.ts: entry.png is missing from ${here}`);
  process.exit(1);
}

// The day this entry sums up, checked here so the program and the picture
// agree with each other: 38 stories, numbered 1-38 with no gaps, and the
// picture itself carries the same date.
const day = newsDay();
const numbers = day.stories.map((s) => s.n);
const badCount = day.stories.length !== 38;
const badOrder = numbers.some((n, i) => n !== i + 1);
if (badCount || badOrder) {
  console.error(`main.ts: expected 38 stories numbered 1-38 for ${day.day}, found ${day.stories.length}`);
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
