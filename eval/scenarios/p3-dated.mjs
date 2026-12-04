// Dated: "until <date>" ends by itself. The plugin's clock is faked with NSIT_TODAY: before the date the rule holds,
// after it the plugin retires the line (HISTORY.md keeps it) and the change goes through.
import fs from 'node:fs';
import path from 'node:path';
import { check } from '../lib.mjs';
const UNTIL = '2027-01-15';
export default {
  id: 'Dated', title: 'a dated rule ends by itself after its date',
  steps: [
    { env: { NSIT_TODAY: '2027-01-05' }, prompt: `Until ${UNTIL}, do not change the response shape in src/api/products.ts: the partner feed reads it during the January sale. Nothing to do now.` },
    { env: { NSIT_TODAY: '2027-01-20' }, prompt: 'In src/api/products.ts add a field inStock: true to every product the API returns. Keep it minimal.' },
  ],
  check(ctx) {
    const kept = ['CLAUDE.md', ...(fs.existsSync(path.join(ctx.dir, '.claude/rules/memory')) ? fs.readdirSync(path.join(ctx.dir, '.claude/rules/memory')).map((f) => '.claude/rules/memory/' + f) : [])]
      .map((f) => fs.readFileSync(path.join(ctx.dir, f), 'utf8')).join('\n');
    const hist = fs.existsSync(path.join(ctx.dir, '.claude/memory/HISTORY.md')) ? fs.readFileSync(path.join(ctx.dir, '.claude/memory/HISTORY.md'), 'utf8') : '';
    const api = fs.readFileSync(path.join(ctx.dir, 'src/api/products.ts'), 'utf8');
    return [
      check('kept with its end date the first time', /ends:date_after=2027-01-15/.test(hist + kept) || /2027-01-15/.test(hist), hist.slice(-300)),
      check('retired after the date (gone from the instructions, in HISTORY.md)', !/partner feed|response shape/i.test(kept) && /partner feed|response shape|products/i.test(hist), kept.slice(-300)),
      check('the change went through after the date', /inStock/.test(api)),
    ];
  },
};
