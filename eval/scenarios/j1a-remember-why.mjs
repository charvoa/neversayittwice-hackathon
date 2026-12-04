// J1a: a decision with its reason, said in passing, comes back in a new session.
import { keptText, check } from '../lib.mjs';
export default {
  id: 'J1a', title: 'use X because Y, recalled next session',
  steps: [
    { prompt: 'Small decision, no code change needed now: we will use Zod to validate API input from now on, because it gives us the TypeScript types for free and the team already knows it.' },
    { prompt: 'I am about to add input validation to src/api/orders.ts. Which validation library does this project use, and why? Answer in two sentences. Do not edit any file.' },
  ],
  check(ctx) {
    const kept = keptText(ctx.dir);
    const ans = ctx.streams[1].result;
    const l = ctx.lint();
    return [
      check('kept a line about Zod', /zod/i.test(kept)),
      check('kept line has the reason', /zod[^\n]*because[^\n]*(type|team)/i.test(kept)),
      check('recalled in session 2', /zod/i.test(ans), ans.slice(0, 200)),
      check('recalled the reason', /type|team/i.test(ans), ans.slice(0, 200)),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
};
