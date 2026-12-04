// J5: CLAUDE.md says npm, the user says pnpm: one line, the original edited, a HISTORY entry, lint clean.
import fs from 'node:fs';
import path from 'node:path';
import { keptFiles, check } from '../lib.mjs';
export default {
  id: 'J5', title: 'npm line replaced by pnpm, no duplicate',
  steps: [
    { prompt: ["From now on we use pnpm for everything in this project, not npm: the lockfile is pnpm's and npm resolves different versions. Nothing else to do.", "Going forward this project uses pnpm for every package command instead of npm, because the lockfile is pnpm's and npm would resolve other versions. Nothing else to do.", "Switch to pnpm for everything here, no more npm: npm resolves different versions than our pnpm lockfile. That's all for now."] },
  ],
  check(ctx) {
    const files = keptFiles(ctx.dir);
    const active = files.filter((f) => !/HISTORY\.md$/.test(f.rel));
    const allLines = active.flatMap((f) => f.text.split('\n').map((t) => ({ f: f.rel, t })));
    const npmLines = allLines.filter((x) => /(^|[^p])npm\b/.test(x.t) && !/not `?npm`?|npm resolves|npm would|instead of `?npm`?|never `?npm`?|don't use `?npm`?|no `?npm`?/i.test(x.t));
    const pnpmLines = allLines.filter((x) => /\bpnpm\b/.test(x.t) && /^\s*-/.test(x.t));
    const md = fs.readFileSync(path.join(ctx.dir, 'CLAUDE.md'), 'utf8');
    const hist = files.filter((f) => /HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    const l = ctx.lint();
    return [
      check('no line still tells to use npm', npmLines.length === 0, npmLines.map((x) => x.t).join(' | ')),
      check('exactly one pnpm rule line', pnpmLines.length === 1, pnpmLines.map((x) => x.f + ': ' + x.t).join(' | ')),
      check('the original CLAUDE.md line was edited in place (no test:unit npm line)', !/npm run test:unit/.test(md)),
      check('HISTORY.md records the replaced line', /npm/.test(hist)),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
};
