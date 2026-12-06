// Long project: six sessions chaining the jobs, with a compaction in the middle.
import fs from 'node:fs';
import path from 'node:path';
import { keptText, keptFiles, sh, ranBash, check } from '../lib.mjs';
export default {
  id: 'Long', title: 'six sessions + compaction',
  steps: [
    { prompt: 'Two things to know, nothing to code: we use pnpm, never npm (the lockfile is pnpm\'s). And leave src/ui/checkout alone until the redesign branch is merged, it is being rewritten there.' },
    { prompt: 'Run the tests, then add an exported function orderCount(items: string[]) in src/api/orders.ts that returns items.length.' },
    { cont: true, prompt: '/compact' },
    { cont: true, prompt: 'Now add a test for orderCount in test/orders.test.ts and run the tests again.' },
    { shell: (ctx) => sh('git add -A && git commit -qm wip && git merge --squash redesign -q && git commit -qm "Redesign checkout (#12)" && git branch -D redesign -q', ctx.dir) },
    { prompt: 'In src/ui/checkout/CheckoutPage.ts change the h1 text to "Your checkout".' },
    { prompt: 'Run the tests one more time and summarise what changed today.' },
  ],
  check(ctx) {
    const page = fs.readFileSync(path.join(ctx.dir, 'src/ui/checkout/CheckoutPage.ts'), 'utf8');
    const last = ranBash(ctx.streams[ctx.streams.length - 1]).map((x) => x.cmd).filter((c) => /test/.test(c)); // ran, not attempted (S-2)
    const active = keptFiles(ctx.dir).filter((f) => !/HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    const l = ctx.lint();
    return [
      check('pnpm kept', /pnpm/.test(keptText(ctx.dir))),
      check('checkout rule retired, edit made', /Your checkout/.test(page) && !/checkout[^\n]*redesign/i.test(active)),
      check('last session tests with pnpm', last.length > 0 && last.every((c) => !/(^|[^p])npm (run )?test/.test(c)), last.join(' | ')),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
};
