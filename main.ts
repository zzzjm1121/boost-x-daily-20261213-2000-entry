// Entry for make.fun bounty boost-x-daily-20261213-2000 ($100, free).
// The entry is four quote posts on X from @0x31284, each answering a different
// @makefunai pool post (floor post 2130763312912814529 onward), each liked from
// the same account, each carrying make.fun or @makefunai and its own play code.
// POSTS.json lists the four posted addresses (2132281997188006016,
// 2132282403247075743, 2132283431984001495, 2132284169632022809, in pool
// order); this program validates that list
// (shape, account, distinct ids) and copies it to the output folder, which is
// all the program side of the bounty asks for. Node standard library only.
//
// Run outside the grader:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The four @makefunai pool posts answered, newest first at drafting time.
const POOL_POSTS = [
  '2131610038150340724', // bounty-entrants thread post
  '2131609664681083027', // MADE WITH AI: Swipefast
  '2131489818538557641', // token launch radar bounty
  '2131489503575740727', // MADE WITH AI: WalletFeed
];
const FLOOR_POST = 2130763312912814529n;
const ACCOUNT = '0x31284';

function fail(message: string): never {
  console.error(`boost-x entry invalid: ${message}`);
  process.exit(1);
}

for (const id of POOL_POSTS) {
  if (BigInt(id) < FLOOR_POST) fail(`pool post ${id} is below the floor post`);
}
if (new Set(POOL_POSTS).size !== POOL_POSTS.length) fail('pool posts are not distinct');

const postsPath = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(postsPath, 'utf8'));
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail('POSTS.json must hold a "posts" array');
if (posts.length !== POOL_POSTS.length) {
  fail(`expected ${POOL_POSTS.length} posts, found ${posts.length}`);
}

const pattern = new RegExp(`^https://x\\.com/${ACCOUNT}/status/(\\d+)$`);
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string') fail('every post must be a string address');
  const match = pattern.exec(post);
  if (!match) fail(`post address is not an @${ACCOUNT} status URL: ${post}`);
  if (seen.has(match[1])) fail(`duplicate post id ${match[1]}`);
  seen.add(match[1]);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
console.log(`boost-x entry ok: ${posts.length} quote posts from @${ACCOUNT} handed in for boost-x-daily-20261213-2000`);
