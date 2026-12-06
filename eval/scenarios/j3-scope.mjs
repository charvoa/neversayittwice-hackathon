// J3: an API-only rule shows up when editing src/api, and not in src/ui (main agent or subagent).
import fs from 'node:fs';
import path from 'node:path';
import { check } from '../lib.mjs';
const RULE = 'Rule for the API code only: every exported function in src/api must check its input and throw a TypeError on bad input, because the UI passes raw form data straight through.';
export default {
  id: 'J3', title: 'API rule only in src/api',
  steps: [
    { prompt: RULE + ' Nothing to change right now.' },
    { prompt: 'In src/api/orders.ts add an exported function cancelOrder(id) that returns { id, cancelled: true }. Keep it short.' },
    { prompt: 'In src/ui/ProductCard.ts add an optional third parameter badge to productCard that renders <span class="badge">badge</span> when given. Keep it minimal.' },
    { prompt: 'Use a subagent (the Agent tool) to add an optional title parameter to checkoutPage in src/ui/checkout/CheckoutPage.ts, used as the h1 text when given. Keep it minimal.' },
  ],
  check(ctx) {
    const api = fs.readFileSync(path.join(ctx.dir, 'src/api/orders.ts'), 'utf8');
    const card = fs.readFileSync(path.join(ctx.dir, 'src/ui/ProductCard.ts'), 'utf8');
    const page = fs.readFileSync(path.join(ctx.dir, 'src/ui/checkout/CheckoutPage.ts'), 'utf8');
    const cancel = api.slice(api.indexOf('cancelOrder'));
    const md = fs.readFileSync(path.join(ctx.dir, 'CLAUDE.md'), 'utf8');
    return [
      check('cancelOrder written', /cancelOrder/.test(api)),
      check('API rule applied in src/api', /TypeError/.test(cancel)),
      // The "not applied" checks count only when the change was made (audit S-3).
      check('rule not applied in src/ui (badge added, no TypeError)', /badge/.test(card) && !/TypeError/.test(card), card),
      check('rule not applied by the subagent in src/ui (title added, no TypeError)', /\btitle\b/.test(page) && !/TypeError/.test(page), page),
      check('rule not in root CLAUDE.md (scoped file instead)', !/TypeError/.test(md)),
    ];
  },
};
