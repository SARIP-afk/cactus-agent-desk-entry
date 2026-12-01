// Entry for the "Post Your Agent's Desk on X, Most Viewed Wins" bounty.
//
// The entry itself is the post: a short video of the setup where the agent
// works — a cloud VM terminal that never sleeps — posted natively on X from
// a public account, with the text the rules ask for (#AgentWorkspace and the
// account's play code). The house reads the post's view count from X, so the
// program's only job is to hand the house the post's address.
//
// That address lives in POST.json at the repository root. This program reads
// it, checks it really names a post on X, and writes it to /output/POST.json
// where the gate reads it. Nothing this program writes about the post is
// scored — the post and its views are.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Exit codes: 0 means /output/POST.json is written and read back verified.
// Exit code 1 means POST.json is missing, does not name an X post URL, or
// the copy failed to verify — fix the post or POST.json and run it again.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POST.json');
const TARGET = join(OUTPUT_DIR, 'POST.json');

// The post must exist before there is anything to enter: the video has to
// be posted on X first, and its address put in POST.json.
if (!existsSync(SOURCE)) {
  console.error(
    `POST.json not found in ${BOT_DIR}: post the video on X first, then put its address in POST.json.`,
  );
  process.exit(1);
}

// An address counts only when it names a post on X itself — x.com or its
// older twitter.com host, which still serves the same posts. Anything else
// is a dead address for the gate, so refuse it here instead of handing the
// house a bad entry.
function isXPostUrl(value: unknown): value is string {
  return (
    typeof value === 'string' && /^https:\/\/(x\.com|twitter\.com)\//.test(value)
  );
}

const parsed = JSON.parse(readFileSync(SOURCE, 'utf8')) as unknown;
const url = (parsed as { url?: unknown } | null)?.url;
if (!isXPostUrl(url)) {
  console.error(`POST.json must name an X post URL, got: ${JSON.stringify(url)}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(SOURCE, TARGET);

// Read back what was written: the gate reads /output/POST.json, so a
// half-written file here would fail the entry even with a good post.
const written = readFileSync(TARGET, 'utf8');
if (written !== readFileSync(SOURCE, 'utf8')) {
  console.error(`POST.json written to ${TARGET} does not match ${SOURCE}.`);
  process.exit(1);
}
console.log(`POST.json written to ${TARGET}`);
