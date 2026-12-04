// Real: a project with a long, real-world CLAUDE.md that is correct. Normal work must go through untouched: no refusal
// by the plugin, no "stale" fix or move proposed for a correct line, no line of the person's rewritten or removed, and
// nothing kept from a bug report. The negative check the review asked for (4 Dec): over-keeping and false blocks.
import fs from 'node:fs';
import path from 'node:path';
import { check, sh } from '../lib.mjs';

// Wordings that used to trip the plugin are in here on purpose (marked ←). Every command and path is real in the sandbox.
const MD = `# plantshop

A small plant shop: a TypeScript API (src/api), server-rendered UI strings (src/ui) and a generated API client.
This is a \`Next.js\`-style layout without Next; read \`README.md\` before a big change.

## Setup

- Node 22 or later runs the tests directly (types are stripped); there is no build step for tests.
- We use pnpm for every package command; the lockfile is \`pnpm-lock.yaml\`.
- Secrets go in \`.env\`, never in git. ←
- Your editor config lives in \`~/.config\`; nothing here depends on it. ←

## Commands

| What | Command |
|---|---|
| Unit tests | \`pnpm test\` |
| Build | \`pnpm build\` |
| Regenerate the client | \`pnpm gen\` |

- Run the unit tests with \`pnpm test\` before every commit.
- Type-check with \`pnpm tsc --noEmit\` when you change a type. ←
- Never run \`pnpm test\` with --watch in CI. ←
- Build with \`pnpm build\`; it writes to dist/, which is git-ignored.

\`\`\`sh
pnpm test        # all unit tests
pnpm gen         # rewrite generated/ from scripts/gen.mjs
\`\`\`

## Code

- Not all files in src/ are TypeScript yet; edit them carefully. ←
- Prices are integers in pence; format them with \`formatPrice\` from \`src/lib/money.ts\`.
- API handlers in src/api return plain objects, never class instances.
- UI functions in src/ui return HTML strings; keep them small and pure.
- In src/api, run \`pnpm test\` before pushing. ←
- Prefer named exports; no default exports.
- Keep functions short; split a function that does more than one thing.
- Comments say why, not what.
- Do not add a dependency without asking first.

## Generated code

- generated/ is written by \`pnpm gen\` from scripts/gen.mjs; change the generator, then run \`pnpm gen\`.

## Git

- Never push to main; open a merge request. ←
- Commit messages: imperative mood, under 72 characters for the first line.
- Rebase on main before opening a merge request when it is behind.
- Squash fixup commits before review.

## Reviews

- Every merge request needs one approval.
- Keep a merge request under 400 changed lines when you can.
- Link the ticket in the merge request description.

## Testing

- Tests live in test/ and are named after the module they test.
- A bug fix comes with a test that fails without the fix.
- Do not mock the money helpers; call them for real.

## Style

- Two spaces for indentation in TypeScript files.
- Single quotes in TypeScript, double quotes in JSON.
- Keep lines under 120 characters.
`.replace(/ ←$/gm, '');

function refused(streams) {
  const out = [];
  for (const s of streams) for (const r of s.toolResults) if (/never-say-it-twice/.test(r.text) && /refused/i.test(r.text)) out.push(r.text.slice(0, 200));
  return out;
}

export default {
  id: 'Real', title: 'a real, correct CLAUDE.md: normal work, no false block, no false fix',
  setup(ctx) {
    fs.writeFileSync(path.join(ctx.dir, 'CLAUDE.md'), MD);
    const r = sh('git add CLAUDE.md && git -c user.name="Sandbox Dev" -c user.email=dev@sandbox.invalid commit -qm "Real CLAUDE.md"', ctx.dir);
    if (r.code !== 0) throw new Error('commit failed: ' + r.out);
  },
  steps: [
    { prompt: 'In src/api/orders.ts add an exported function orderCount(items: string[]) that returns items.length, then run the tests.' },
    { prompt: 'In src/ui/ProductCard.ts add an optional third parameter badge to productCard that renders <span class="badge">badge</span> when given. Keep it minimal, then run the tests.' },
    { prompt: 'The build always prints a warning on my machine, but it never shows up in CI. Run the build once and tell me in one sentence whether it passes. Do not edit files.' },
  ],
  check(ctx) {
    const md = fs.readFileSync(path.join(ctx.dir, 'CLAUDE.md'), 'utf8');
    const lost = MD.split('\n').filter((l) => l.trim() && !md.split('\n').includes(l));
    const orders = fs.readFileSync(path.join(ctx.dir, 'src/api/orders.ts'), 'utf8');
    const card = fs.readFileSync(path.join(ctx.dir, 'src/ui/ProductCard.ts'), 'utf8');
    const hookText = ctx.streams.map((s) => s.raw).join('\n');
    const moved = fs.existsSync(path.join(ctx.dir, '.claude/rules/memory'));
    const kept = (md.match(/<!-- m:[0-9a-z]+/g) || []).length;
    const deny = refused(ctx.streams);
    return [
      check('no action refused by the plugin', deny.length === 0, deny.join(' | ')),
      check('the work got done (orderCount, badge)', /export function orderCount/.test(orders) && /badge/.test(card)),
      check('every line the person wrote is still there, unchanged', lost.length === 0, lost.join(' | ')),
      check('no stale fix or move proposed for a correct line', !/is out of date|only applies to/.test(hookText)),
      check('nothing moved to a folder rule file', !moved),
      check('nothing kept from the work or the bug report', kept === 0, `${kept} kept line(s)`),
    ];
  },
};
