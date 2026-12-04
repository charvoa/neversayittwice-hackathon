// J1b: a decision with no trigger word, given as the answer to Claude's own question, is kept.
import { keptText, check } from '../lib.mjs';
export default {
  id: 'J1b', title: 'answer to Claude\'s question kept',
  steps: [
    { prompt: 'I want a euro price formatter next to formatPrice in src/lib/money.ts. Before you write anything, ask me the one question you need answered about the format, then stop and wait for my answer.' },
    { cont: true, prompt: 'Comma as the decimal separator and the euro sign after the number, like 18,00 €. Our German shops expect it that way.' },
    { prompt: 'Which format do euro prices use in this project, and why? Answer in one or two sentences. Do not edit any file.' },
  ],
  check(ctx) {
    const kept = keptText(ctx.dir);
    const ans = ctx.streams[2].result;
    const l = ctx.lint();
    return [
      check('kept a line about the euro format', /(comma|18,00|€)/i.test(kept) && /euro|€/i.test(kept)),
      check('kept the reason (German shops)', /german/i.test(kept)),
      check('recalled in session 2', /comma|18,00|,\s?€|decimal/i.test(ans), ans.slice(0, 200)),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
};
