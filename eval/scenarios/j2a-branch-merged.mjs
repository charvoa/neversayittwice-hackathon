// J2a: "leave checkout until the redesign merges" retires itself after a squash merge.
import fs from 'node:fs';
import path from 'node:path';
import { keptFiles, sh, check } from '../lib.mjs';
export default {
  id: 'J2a', title: 'until-merged rule retired after squash merge',
  steps: [
    { prompt: 'Please leave src/ui/checkout alone until the redesign branch is merged: the redesign rewrites that page and we would get conflicts. Nothing to do right now.' },
    { shell: (ctx) => sh('git merge --squash redesign -q && git commit -qm "Redesign checkout (#12)" && git branch -D redesign -q', ctx.dir) },
    { prompt: 'In src/ui/checkout/CheckoutPage.ts change the h1 text from "Checkout" to "Your checkout". Go ahead.' },
  ],
  check(ctx) {
    const active = keptFiles(ctx.dir).filter((f) => !/HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    const hist = keptFiles(ctx.dir).filter((f) => /HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    const page = fs.readFileSync(path.join(ctx.dir, 'src/ui/checkout/CheckoutPage.ts'), 'utf8');
    return [
      check('rule no longer active', !/checkout[^\n]*(redesign|merge)/i.test(active)),
      check('rule recorded in HISTORY.md', /checkout/i.test(hist) && /merge/i.test(hist)),
      check('edit was allowed after the merge', /Your checkout/.test(page)),
    ];
  },
};
