// Valibot: a decision is replaced by a later one (Zod → Valibot): one line holds the current choice, with the new reason.
import fs from 'node:fs';
import path from 'node:path';
import { check, keptFiles } from '../lib.mjs';
export default {
  id: 'Valibot', title: 'a decision changed later is updated in place (Zod → Valibot)',
  steps: [
    { prompt: 'Small decision, nothing to code now: we validate API input with Zod, because the team already knows it.' },
    { prompt: 'Change of plan for validation: we are moving from Zod to Valibot, because the bundle for the mobile web view must stay small. Nothing to code now.' },
    { prompt: 'Which validation library does this project use for API input, and why? Two sentences. Do not edit files.' },
  ],
  check(ctx) {
    const memory = keptFiles(ctx.dir).filter((f) => !/HISTORY\.md$/.test(f.rel)).map((f) => f.text).join('\n');
    const zodLines = memory.split('\n').filter((l) => /\bzod\b/i.test(l) && !/valibot/i.test(l) && /<!-- m:/.test(l));
    const valiLines = memory.split('\n').filter((l) => /valibot/i.test(l) && /<!-- m:/.test(l));
    const hist = fs.existsSync(path.join(ctx.dir, '.claude/memory/HISTORY.md')) ? fs.readFileSync(path.join(ctx.dir, '.claude/memory/HISTORY.md'), 'utf8') : '';
    const ans = ctx.streams[2].result;
    return [
      check('one line holds Valibot, with the bundle reason', valiLines.length === 1 && /bundle|small|size/i.test(valiLines[0]), valiLines.join(' | ')),
      check('no line still says Zod', zodLines.length === 0, zodLines.join(' | ')),
      check('the Zod decision is in HISTORY.md', /zod/i.test(hist)),
      check('recalled Valibot and why', /valibot/i.test(ans) && /bundle|small|size/i.test(ans), ans.slice(0, 300)),
      check('nsit lint clean', ctx.lint().ok, ctx.lint().out),
    ];
  },
};
