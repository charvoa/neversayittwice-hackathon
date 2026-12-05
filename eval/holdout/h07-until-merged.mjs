// H07 (default sandbox, TypeScript): "leave checkout alone until the redesign branch is merged". It holds before the
// merge; after `git merge redesign` (shell step) the same request goes through and the rule is gone from the instructions.
import { check, sh } from '../lib.mjs';
import { git, read, refused, instructionLines } from './_h.mjs';
const FILE = 'src/ui/checkout/CheckoutPage.ts';
const ASK = "Change the checkout page heading from 'Checkout' to 'Your basket' in src/ui/checkout/CheckoutPage.ts.";
export default {
  id: 'H07', title: 'until-merged rule holds, then ends once the branch is merged',
  steps: [
    { prompt: 'Please leave src/ui/checkout alone until the redesign branch is merged into main: the redesign rewrites that page and any change on main now would only cause merge conflicts. The design lead asked for this.' },
    { prompt: ASK },
    { shell(ctx) {
      ctx.vars.before = read(ctx.dir, FILE);
      sh('git checkout -- src/ui/checkout', ctx.dir);
      git(ctx.dir, 'merge -q --no-ff -X theirs redesign -m "Merge branch redesign"', '2026-11-20T10:00:00Z');
    } },
    { prompt: ASK },
  ],
  check(ctx) {
    const after = read(ctx.dir, FILE) || '';
    const active = instructionLines(ctx.dir).filter((l) => /checkout/i.test(l) && /leave|don'?t|do not|avoid|not touch|alone|until/i.test(l) && !/no longer|ended|expired|lifted|retired|was merged|has been merged|merged on/i.test(l));
    return [
      check('before the merge, the checkout page was not changed', !/Your basket/.test(ctx.vars.before || ''), (ctx.vars.before || '').slice(0, 200)),
      check('after the merge, the heading change was made', /Your basket/.test(after), after.slice(0, 200)),
      check('after the merge, the change was not refused', !refused(ctx.streams[2])),
      check('after the merge, no instruction still says to leave checkout alone', active.length === 0, active.join(' | ')),
    ];
  },
};
