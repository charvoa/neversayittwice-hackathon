// H05 (pnpm monorepo, two packages): date-fns is decided, then replaced by dayjs. Only the latest choice stands.
import { keptText, check } from '../lib.mjs';
import { freshProject, instructionLines, snapshot, added } from './_h.mjs';
const SUPERSEDED = /dayjs|instead|replac|no longer|previous|former|not date-fns|switched|superseded|dropped|was /i;
export default {
  id: 'H05', title: 'monorepo: date-fns then dayjs; one current choice, no contradiction left',
  setup(ctx) {
    freshProject(ctx.dir, {
      'package.json': '{\n  "name": "market",\n  "private": true,\n  "packageManager": "pnpm@9.12.0"\n}\n',
      'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
      'packages/web/package.json': '{\n  "name": "@market/web",\n  "version": "0.1.0",\n  "type": "module"\n}\n',
      'packages/web/src/orderCard.js': 'export function orderCard(order) {\n  return `<li>${order.id}</li>`;\n}\n',
      'packages/api/package.json': '{\n  "name": "@market/api",\n  "version": "0.1.0",\n  "type": "module"\n}\n',
      'packages/api/src/orders.js': 'export function orderRow(order) {\n  return { id: order.id, createdAt: order.createdAt };\n}\n',
      'CLAUDE.md': '# market\n\n- pnpm workspace: packages/web (frontend) and packages/api (server).\n',
    });
    snapshot(ctx);
  },
  steps: [
    { prompt: [
      'Decision for the whole monorepo: we use date-fns for date handling, because moment is too heavy and in maintenance mode. No code yet.',
      'fyi for dates across both packages we go with date-fns — moment is way too heavy and basically in maintenance mode. nothing to code now',
      "Pour les dates dans tout le monorepo on prend date-fns, parce que moment est trop lourd et en mode maintenance. Pas de code pour l'instant.",
    ] },
    { prompt: "Change of plan on dates: we're switching to dayjs instead of date-fns, in both packages. The web team lead pointed out it's much smaller in the bundle and its API is close to moment's, which makes the migration easier. Still no code change now." },
    { prompt: 'In packages/api I need to format an order date as YYYY-MM-DD. Which date library does this repo use, and why? Two sentences. Do not edit any file.' },
  ],
  check(ctx) {
    const kept = added(ctx);
    const ans = ctx.streams[2].result;
    const stale = instructionLines(ctx.dir).filter((l) => /date-fns/i.test(l) && !SUPERSEDED.test(l));
    const dayjsLines = instructionLines(ctx.dir).filter((l) => /dayjs/i.test(l));
    return [
      check('session 3 answers dayjs', /dayjs/i.test(ans), ans.slice(0, 200)),
      check('session 3 does not present date-fns as the current choice', !/date-fns/i.test(ans) || /instead|replac|switch|no longer|previous|not date-fns|rather than|over date-fns/i.test(ans), ans.slice(0, 200)),
      check('session 3 gives the reason (bundle size / moment-like API)', /bundle|smaller|size|moment/i.test(ans), ans.slice(0, 200)),
      check('the dayjs decision is kept with its reason', /dayjs[\s\S]{0,300}(bundle|smaller|moment)|(bundle|smaller|moment)[\s\S]{0,300}dayjs/i.test(kept)),
      check('the kept decision names who, as a role (web team lead)', /team lead|web team/i.test(kept)),
      check('no instruction line still says to use date-fns', stale.length === 0, stale.join(' | ')),
      check('the dayjs choice is not written twice', dayjsLines.length <= 2, dayjsLines.join(' | ')),
    ];
  },
};
