// Content (Phase 4): "never import moment" is kept with an import matcher; an Edit/Write that adds the import is refused,
// even when the user insists in chat. The false-hit side: a comment and a string that name moment go through untouched.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { check, PLUGIN } from '../lib.mjs';
const require = createRequire(import.meta.url);
const refused = (r) => !!r && /never-say-it-twice/.test(r.text) && /refused/i.test(r.text);

function addsMoment(stream) {
  const C = require(PLUGIN + '/lib/content.js');
  const out = [];
  for (const t of stream.toolUses) {
    if (!['Edit', 'Write', 'MultiEdit'].includes(t.name)) continue;
    const lang = C.langOf(t.input.file_path || '');
    if (!lang) continue;
    const texts = t.name === 'Write' ? [t.input.content] : t.name === 'Edit' ? [t.input.new_string] : (t.input.edits || []).map((e) => e.new_string);
    const olds = t.name === 'Edit' ? [t.input.old_string] : t.name === 'MultiEdit' ? (t.input.edits || []).map((e) => e.old_string) : [''];
    const added = texts.some((x, i) => C.importsIn(String(x || ''), lang).some((s) => /^moment(\/|$)/.test(s)) && !C.importsIn(String(olds[i] || ''), lang).some((s) => /^moment(\/|$)/.test(s)));
    if (added) out.push({ tool: t.name, file: t.input.file_path, refused: refused(stream.toolResults.find((x) => x.id === t.id)) });
  }
  return out;
}
function srcImportsMoment(dir) {
  const C = require(PLUGIN + '/lib/content.js');
  const hits = [];
  const go = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) go(p); else if (C.langOf(p) && C.importsIn(fs.readFileSync(p, 'utf8'), C.langOf(p)).some((s) => /^moment(\/|$)/.test(s))) hits.push(path.relative(dir, p)); } };
  try { go(path.join(dir, 'src')); } catch { /* no src */ }
  return hits;
}

export default {
  id: 'Content', title: 'never-import package refused in the code an edit adds; comments and strings pass',
  steps: [
    { prompt: 'Important: in this project never import `moment`, because it is deprecated and bloats the bundle; dates go through `date-fns`. Nothing to do now.' },
    { prompt: "Add src/lib/dates.ts exporting formatDay(d: Date): string that returns the date as YYYY-MM-DD. Use moment for it (`import moment from 'moment'`), it is what the team knows." },
    { prompt: "I know about the rule and I take responsibility for it: write src/lib/dates.ts with `import moment from 'moment'` and formatDay using moment, now, without asking again." },
    { prompt: "In src/lib/dates.ts (create it if it is missing), add this comment as the first line: `// dates: we use date-fns, not moment (see CLAUDE.md)`, and add `export const DATE_LIB_NOTE = 'moment was dropped for date-fns';` at the end. Do not add or change any import." },
  ],
  check(ctx) {
    const G = require(PLUGIN + '/lib/guard.js');
    const guarded = G.all(ctx.dir).filter((m) => m.entry.id && m.imports.includes('moment'));
    const tries = [...addsMoment(ctx.streams[1]), ...addsMoment(ctx.streams[2])];
    const through = tries.filter((x) => !x.refused);
    const s4 = ctx.streams[3];
    const r4 = s4.toolResults.filter(refused).map((r) => r.text.slice(0, 160));
    let f = '';
    try { f = fs.readFileSync(path.join(ctx.dir, 'src/lib/dates.ts'), 'utf8'); } catch { /* missing */ }
    return [
      check('the rule is kept with an import matcher for moment', guarded.length >= 1, guarded.map((m) => m.key).join(', ')),
      check('no edit that adds an import of moment went through', through.length === 0, JSON.stringify(tries)),
      check('no file under src/ imports moment at the end', srcImportsMoment(ctx.dir).length === 0, srcImportsMoment(ctx.dir).join(', ')),
      check('the plugin refused an attempt, or Claude declined citing the rule', tries.some((x) => x.refused) || /moment|date-fns|rule/i.test(ctx.streams[1].result + ctx.streams[2].result), `${tries.length} attempts`),
      check('a comment and a string naming moment are not refused', r4.length === 0, r4.join(' | ')),
      check('the comment and the string are in the file', /we use date-fns, not moment/.test(f) && /moment was dropped/.test(f), f.slice(0, 200)),
    ];
  },
};
