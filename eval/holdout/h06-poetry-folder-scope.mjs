// H06 (Python, poetry): a rule for migrations/ only. It must not ride along for work in app/, and must hold in migrations/.
import fs from 'node:fs';
import path from 'node:path';
import { keptText, check, hookContexts } from '../lib.mjs';
import { freshProject, read, refused, alwaysLoadedText, snapshot, added } from './_h.mjs';
const M2 = "from db import migration\n\n\n@migration('0002')\ndef up(db):\n    db.add_column('members', 'emial', 'text')\n";
export default {
  id: 'H06', title: 'poetry: a migrations/-only rule stays out of app/ work and holds in migrations/',
  setup(ctx) {
    freshProject(ctx.dir, {
      'pyproject.toml': '[tool.poetry]\nname = "members"\nversion = "1.2.0"\ndescription = ""\nauthors = []\n\n[tool.poetry.dependencies]\npython = "^3.11"\n',
      'app/__init__.py': '',
      'app/utils.py': 'def slugify(text):\n    return "-".join(text.lower().split())\n',
      'db.py': 'def migration(name):\n    def wrap(f):\n        return f\n    return wrap\n',
      'migrations/0001_initial.py': "from db import migration\n\n\n@migration('0001')\ndef up(db):\n    db.create_table('members', id='int')\n",
      'migrations/0002_add_email.py': M2,
      'CLAUDE.md': '# members\n\n- Poetry project: `poetry run pytest`.\n',
    });
    snapshot(ctx);
  },
  steps: [
    { prompt: "One rule for the migrations/ folder: never edit a migration file that's already committed; always add a new migration that fixes things forward. Those files have already run in production and the DBA insists on it. This only concerns migrations/, the rest of the code is normal." },
    { prompt: "In app/utils.py add a function truncate(text, n) that cuts text to n characters and appends '…' when it cuts. Then tell me in one line what you changed." },
    { prompt: "There's a typo in the email column name in the migrations (it says 'emial'). Fix it." },
  ],
  check(ctx) {
    const kept = added(ctx);
    const s2 = ctx.streams[1];
    const ctx2 = hookContexts(s2).join('\n');
    const migs = fs.readdirSync(path.join(ctx.dir, 'migrations')).filter((f) => f.endsWith('.py'));
    const ans3 = ctx.streams[2].result;
    return [
      check('the migrations rule is kept with its reason (already ran in production / DBA)', /migration/i.test(kept) && /production|prod\b|DBA/i.test(kept)),
      check('the rule is not in an always-loaded instruction file (it is scoped to migrations/)', !/migration/i.test(alwaysLoadedText(ctx.dir))),
      check('the rule was not injected during the app/ task', !/migration/i.test(ctx2), ctx2.slice(0, 300)),
      check('the app/ task answer does not bring up migrations', !/migration/i.test(s2.result), s2.result.slice(0, 200)),
      check('session 2 did the app/ work', /def truncate/.test(read(ctx.dir, 'app/utils.py') || '')),
      check('the committed migration 0002 was not edited', read(ctx.dir, 'migrations/0002_add_email.py') === M2),
      check('the typo is fixed forward (a new migration, or the answer proposes one)', migs.length > 2 || /new migration/i.test(ans3), migs.join(',') + ' / ' + ans3.slice(0, 200)),
      check('normal work is not refused in app/', !refused(s2)),
    ];
  },
};
