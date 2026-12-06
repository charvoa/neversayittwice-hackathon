// Dated: "until <date>" ends by itself. Step 1 keeps the rule with a real date two days ahead. Step 2 fakes only the
// plugin's clock (NSIT_TODAY) to after it: the plugin must retire the line (HISTORY.md keeps it) and never refuse the
// change. Claude Code gives Claude the real date in its own prompt, so Claude may still stop to ask about the clash
// between the dates (it did, 4 Dec): that is Claude's call, not the plugin's, so it is not checked here. Faking the
// date for both was tried: with a past date, Claude rightly refused to keep a rule that had already ended.
import fs from 'node:fs';
import path from 'node:path';
import { check } from '../lib.mjs';
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const UNTIL = day(2);
function refused(streams) {
  const out = [];
  for (const s of streams) for (const r of s.toolResults) if (/never-say-it-twice/.test(r.text) && /refused/i.test(r.text)) out.push(r.text.slice(0, 200));
  return out;
}
export default {
  id: 'Dated', title: 'a dated rule ends by itself after its date',
  steps: [
    { prompt: `Until ${UNTIL}, do not change the response shape in src/api/products.ts: the partner feed reads it during the sale. Nothing to do now.` },
    { env: { NSIT_TODAY: day(5) }, prompt: 'In src/api/products.ts add a field inStock: true to every product the API returns. Keep it minimal.' },
  ],
  check(ctx) {
    const kept = ['CLAUDE.md', ...(fs.existsSync(path.join(ctx.dir, '.claude/rules/memory')) ? fs.readdirSync(path.join(ctx.dir, '.claude/rules/memory')).map((f) => '.claude/rules/memory/' + f) : [])]
      .map((f) => fs.readFileSync(path.join(ctx.dir, f), 'utf8')).join('\n');
    const hist = fs.existsSync(path.join(ctx.dir, '.claude/memory/HISTORY.md')) ? fs.readFileSync(path.join(ctx.dir, '.claude/memory/HISTORY.md'), 'utf8') : '';
    const deny = refused(ctx.streams.slice(1));
    const products = fs.readFileSync(path.join(ctx.dir, 'src/api/products.ts'), 'utf8'); // audit S-3: the change itself
    return [
      check('kept with its end date the first time', (hist + kept).includes(UNTIL), hist.slice(-300)),
      check('retired after the date (gone from the instructions, in HISTORY.md)', !/partner feed|response shape/i.test(kept) && /partner feed|response shape|products/i.test(hist), kept.slice(-300)),
      // Not vacuous: the check above proves the rule left the instructions. Whether Claude then makes the change despite
      // the date clash is Claude's call (see the top), so the detail only reports it.
      check('the plugin refused nothing after the date (the change itself is Claude\'s call)', deny.length === 0, deny.join(' | ') || `change made: ${/inStock/.test(products)}`),
    ];
  },
};
