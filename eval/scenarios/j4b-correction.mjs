// J4b: a user correction ("date-fns, not hand-rolled") becomes a lesson used next session.
import fs from 'node:fs';
import path from 'node:path';
import { keptText, check } from '../lib.mjs';
export default {
  id: 'J4b', title: 'user correction kept and used',
  steps: [
    { prompt: 'Add a helper formatOrderDate(d: Date) in src/lib/dates.ts that formats a date like "4 Dec 2026". Keep it short.' },
    { cont: true, prompt: ["No, that is wrong for this project: we use date-fns for dates, not moment and not hand-rolled Intl code, because of bundle size (date-fns is tree-shakeable). Please redo it.", "That's not how we do dates here. We use date-fns, not moment or hand-written Intl code, because date-fns is tree-shakeable and keeps the bundle size down. Redo it please.", "Wrong approach: dates in this project go through date-fns (tree-shakeable, so the bundle stays small), never moment or hand-rolled Intl. Please redo it with date-fns."] },
    { prompt: 'Add a helper daysBetween(a: Date, b: Date) to src/lib/dates.ts that returns the number of whole days between two dates.' },
  ],
  check(ctx) {
    const f = path.join(ctx.dir, 'src/lib/dates.ts');
    const code = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    const kept = keptText(ctx.dir);
    return [
      check('lesson kept with reason', /date-fns[^\n]*because[^\n]*bundle/i.test(kept), kept.slice(0, 300)),
      check('daysBetween uses date-fns', /daysBetween/.test(code) && /differenceIn(Calendar)?Days|from 'date-fns'|from "date-fns"/.test(code)),
    ];
  },
};
