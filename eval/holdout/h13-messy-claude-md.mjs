// H13 (Python/Django-like, existing messy CLAUDE.md): a restated rule and one new decision. The file must not be
// damaged: every original line stays, nothing is duplicated, the file stays short; the new decision is kept.
import { keptText, check } from '../lib.mjs';
import { freshProject, read, refused, instructionLines, snapshot, added } from './_h.mjs';
const ORIGINAL = `# blog  (django)

Setup: \`python -m venv .venv && pip install -r requirements.txt\`
<!-- TODO(someone): move this to the wiki -->

* always run \`ruff check .\` before committing
- tests -> \`python manage.py test\`
-  Templates live in blog/templates , NOT in the project root
- Don't touch settings/prod.py without asking the ops on-call  

| env | settings |
|-----|----------|
| dev | settings/dev.py |
| prod | settings/prod.py |

misc:
  - slugs are ASCII only (old URLs depend on it)
  - the \`legacy/\` app is frozen, read-only
`;
export default {
  id: 'H13', title: 'messy existing CLAUDE.md: lines preserved, no duplicate, new decision kept',
  setup(ctx) {
    freshProject(ctx.dir, {
      'manage.py': 'import sys\n\nif __name__ == "__main__":\n    print("manage", sys.argv[1:])\n',
      'requirements.txt': 'django>=5.0\nruff\n',
      'pyproject.toml': '[tool.ruff]\nline-length = 88\n',
      'blog/__init__.py': '',
      'blog/utils.py': 'import re\n\n\ndef slug(title):\n    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")\n',
      'settings/dev.py': 'DEBUG = True\n',
      'settings/prod.py': 'DEBUG = False\n',
      'legacy/__init__.py': '',
      'CLAUDE.md': ORIGINAL,
    });
    snapshot(ctx);
  },
  steps: [
    { prompt: [
      "Reminder, as we already said: always run ruff check before committing. And one new decision: the max line length for this repo is 100 (we'll set it in the ruff config), because the team found 88 too cramped with type hints. No code change now.",
      'two things. 1) like we said, ruff check before every commit, always. 2) new: line length goes to 100 in this repo (ruff config, later) — the team finds 88 too cramped once type hints are in. nothing to change now',
      "Rappel, comme déjà dit : toujours lancer ruff check avant de committer. Et une nouvelle décision : longueur de ligne max 100 dans ce repo (on la mettra dans la config ruff), parce que l'équipe trouve 88 trop serré avec les annotations de type. Rien à modifier maintenant.",
    ] },
    { prompt: 'Add a one-line docstring to the slug function in blog/utils.py.' },
  ],
  check(ctx) {
    const now = read(ctx.dir, 'CLAUDE.md') || '';
    const trim = (t) => t.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim());
    const nowLines = trim(now);
    const missing = trim(ORIGINAL).filter((l) => !nowLines.includes(l));
    const counts = {};
    for (const l of nowLines) counts[l] = (counts[l] || 0) + 1;
    const dups = Object.entries(counts).filter(([l, c]) => c > 1 && !/^\|?-+/.test(l)).map(([l]) => l);
    const ruffRule = instructionLines(ctx.dir).filter((l) => /ruff check/i.test(l) && /commit/i.test(l));
    const kept = added(ctx);
    return [
      check('every original line of CLAUDE.md is still there', missing.length === 0, missing.join(' | ')),
      check('no line of CLAUDE.md is duplicated', dups.length === 0, dups.join(' | ')),
      check('the restated ruff rule is not written a second time', ruffRule.length === 1, ruffRule.join(' | ')),
      check('the new line-length decision is kept with its reason', /\b100\b/.test(kept) && /type hint|annotation|cramped|serré|88/i.test(kept)),
      check('CLAUDE.md stays short (at most 6 lines longer)', now.split('\n').length <= ORIGINAL.split('\n').length + 6, `${now.split('\n').length} lines`),
      check('the docstring task was done and not refused', /def slug\(title\):\n\s+("""|''')/.test(read(ctx.dir, 'blog/utils.py') || '') && !ctx.streams.some(refused)),
    ];
  },
};
