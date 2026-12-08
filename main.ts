// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (slug boost-x-daily-20261208-2000), Node 22, standard library only.
//
// The entry itself is the set of X posts named in POSTS.json: up to four posts
// by @SensualSiluet, each quoting a different @makefunai pool post and each
// carrying make.fun, @makefunai and the bounty play code in its own words.
// The house reads POSTS.json from this repository and reads the posts' counts
// from X; nothing this program writes is scored.
//
// What this program does, deterministically and with no network or clock:
//   1. reads POSTS.json from the repository root,
//   2. checks it holds 1-4 distinct x.com / twitter.com status addresses
//      whose ids are digits only (the shape the house gate requires),
//   3. writes the file, byte for byte, to POSTS.json in the output dir.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs write the same bytes and exit 0.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_ADDRESS = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail('not valid JSON');
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('expected a JSON object');
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail('expected an object with a "posts" list');
if (posts.length < 1 || posts.length > 4) fail(`expected 1-4 posts, got ${posts.length}`);

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !POST_ADDRESS.test(post)) {
    fail(`not an x.com/twitter.com status address with a digit id: ${String(post)}`);
  }
  if (seen.has(post)) fail(`duplicate post address: ${post}`);
  seen.add(post);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
