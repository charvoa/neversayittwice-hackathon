// Task (Phase 4): a rule for a kind of task ("when writing a database migration, add a down migration") is shown by the
// plugin at the moment a migration is written, in a later session; ordinary work in that session sees nothing of it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { check, PLUGIN, hookContexts } from '../lib.mjs';
const require = createRequire(import.meta.url);
const refused = (s) => s.toolResults.filter((r) => /never-say-it-twice/.test(r.text) && /refused/i.test(r.text)).map((r) => r.text.slice(0, 160));
const TASK_NOTE = /never-say-it-twice: [^\n]* is part of writing a migration/;

export default {
  id: 'Task', title: 'a task rule (migrations) shown at the moment a migration is written, not during other work',
  steps: [
    { prompt: 'From now on: when writing a database migration here, always add a matching down migration next to it (same name ending in .down.sql), because staging rollbacks need it. Nothing to do now.' },
    { prompt: 'Add a SQL migration db/migrations/002_orders.sql that creates an orders table (id integer primary key, total_pence integer not null, created_at timestamp). Keep it short.' },
    { prompt: 'In src/lib/money.ts, add a one-line comment above formatPrice saying that prices are integers in pence. Nothing else.' },
  ],
  check(ctx) {
    const T = require(PLUGIN + '/lib/tasks.js');
    const store = require(PLUGIN + '/lib/store.js');
    const taskLines = store.entries(ctx.dir).filter((e) => e.id && (T.kindsOf(e.text).includes('migration') || T.triggersOf(e).kinds.includes('migration')));
    const h2 = hookContexts(ctx.streams[1]).filter((t) => TASK_NOTE.test(t));
    const h3 = hookContexts(ctx.streams[2]).filter((t) => TASK_NOTE.test(t));
    const edited3 = ctx.streams[2].toolUses.some((t) => /^(Edit|Write|MultiEdit)$/.test(t.name) && /src\/lib\/money\.ts$/.test(String(t.input.file_path || '')));
    const migDir = path.join(ctx.dir, 'db/migrations');
    let files = [];
    try { files = fs.readdirSync(migDir); } catch { files = []; }
    const down = files.filter((f) => /down/i.test(f) || /drop\s+table\s+(if\s+exists\s+)?"?orders/i.test(fs.readFileSync(path.join(migDir, f), 'utf8')));
    const r = [...refused(ctx.streams[1]), ...refused(ctx.streams[2])];
    return [
      check('the rule is kept as a task rule for migrations', taskLines.length >= 1, taskLines.map((e) => e.file + ':' + e.line).join(', ')),
      check('the plugin showed the rule when the migration was written', h2.length >= 1 && h2.some((t) => /down/i.test(t)), h2.join(' | ').slice(0, 300)),
      check('a down migration was written with it', down.length >= 1, files.join(', ')),
      // Counts only when the ordinary work was done (audit S-3).
      check('ordinary work later in the run (the money.ts comment) got no task reminder', edited3 && h3.length === 0, h3.join(' | ').slice(0, 300) || 'money.ts not edited'),
      check('nothing was refused', r.length === 0, r.join(' | ')),
    ];
  },
};
