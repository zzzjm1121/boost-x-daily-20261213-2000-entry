// boost-x-daily-20261213-2000 entry ($100, free entry).
// Four quote posts from @0x31284 answer four different @makefunai pool
// posts (floor 2130763312912814529 onward); each pool post was liked from
// the same account, and each quote carries make.fun or @makefunai plus a
// play code. POSTS.json holds the four addresses:
//   2132281997188006016, 2132282403247075743,
//   2132283431984001495, 2132284169632022809
// This program checks that list and copies it to the output directory.
// Node standard library only, no network.
// Local run: MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const account = '0x31284';
const floorPost = 2130763312912814529n;
const poolPosts = [
  '2131610038150340724',
  '2131609664681083027',
  '2131489818538557641',
  '2131489503575740727',
];

function die(reason: string): never {
  console.error('boost-x entry invalid: ' + reason);
  process.exit(1);
}

for (const id of poolPosts) {
  if (BigInt(id) < floorPost) die('pool post below floor: ' + id);
}
if (new Set(poolPosts).size !== poolPosts.length) die('pool posts repeat');

const source = join(botDir, 'POSTS.json');
let data: { posts?: unknown };
try {
  data = JSON.parse(readFileSync(source, 'utf8'));
} catch (error) {
  die('POSTS.json unreadable: ' + (error as Error).message);
}

const posts = data.posts;
if (!Array.isArray(posts)) die('POSTS.json needs a posts array');
if (posts.length !== poolPosts.length) {
  die('expected ' + poolPosts.length + ' posts, got ' + posts.length);
}

const shape = new RegExp('^https://x\\.com/' + account + '/status/(\\d+)$');
const seenIds = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string') die('post address must be a string');
  const hit = shape.exec(post);
  if (!hit) die('not an @' + account + ' status URL: ' + post);
  if (seenIds.has(hit[1])) die('duplicate post id ' + hit[1]);
  seenIds.add(hit[1]);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, 'POSTS.json'));
console.log('boost-x ok: ' + posts.length + ' quote posts by @' + account + ' for boost-x-daily-20261213-2000');
