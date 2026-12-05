// Phase 4 item 1: a kept "never import X" / "never call Y" also checks the text an Edit, Write or MultiEdit adds.
// Only lines the plugin kept may refuse; the person's own lines only remind. Text that is removed, already there,
// in a comment or in a string, and files that are not code (the rule's own file, docs) never trip it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const G = require('../lib/guard');
const C = require('../lib/content');
const { main } = require('../lib/cli');

function project(md, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-content-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  if (md != null) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
const KEPT_MOMENT = '- Never import `moment`, because it is deprecated and heavy; use `date-fns`. (user, 2026-12-04, while formatting dates; applies to the whole project) <!-- m:mmm111 -->';
const KEPT_SOFT = '- Format dates with `date-fns`, not `moment`, because moment is in maintenance mode. (user, 2026-12-04, while formatting dates; applies to the whole project) <!-- m:sss222 -->';
const KEPT_BARE = '- Never import moment, because it is deprecated. (user, 2026-12-04, while formatting dates; applies to the whole project) <!-- m:bbb333 -->';
const KEPT_LOG = '- Never call `console.log` in src, because logs go through `logger`. (user, 2026-12-04, while adding logging; applies to the whole project) <!-- m:lll444 -->';
const KEPT_PY = '- Never import `requests`, because the project uses `httpx`. (user, 2026-12-04, while calling the API; applies to the whole project) <!-- m:ppp555 -->';
const OWN = '# app\n\n- Do not import `moment`; use `date-fns`.\n';
const md = (...ls) => '# app\n\n## Project memory\n\n' + ls.join('\n') + '\n';

function hookIn(dir, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const reason = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecisionReason) || '';
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const edit = (dir, file, old_string, new_string) => hookIn(dir, { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file), old_string, new_string } });
const write = (dir, file, content) => hookIn(dir, { tool_name: 'Write', tool_input: { file_path: path.join(dir, file), content } });
const multi = (dir, file, edits) => hookIn(dir, { tool_name: 'MultiEdit', tool_input: { file_path: path.join(dir, file), edits } });

test('import specifiers: real imports only, never in comments or strings', () => {
  const js = [
    "import moment from 'moment';",
    'import { format } from "date-fns";',
    "const x = require('lodash/debounce');",
    "const y = await import('dayjs');",
    "export * from './local';",
    "// import a from 'commented';",
    "/* const b = require('blockcomment'); */",
    "const s = \"import c from 'instring'\";",
    'const t = `require("intemplate")`;',
    "const re = /'/; import d from 'afterregex';",
  ].join('\n');
  assert.deepEqual(C.importsIn(js, 'js').sort(), ['./local', 'afterregex', 'date-fns', 'dayjs', 'lodash/debounce', 'moment']);
  const py = ['import os, requests as r', 'from httpx import Client', '# import commented', 's = "import instring"', '"""', 'import indoc', '"""', 'from . import sibling'].join('\n');
  assert.deepEqual(C.importsIn(py, 'py').sort(), ['httpx', 'os', 'requests']);
});

test('a kept "never import `moment`" refuses an Edit that adds the import, at once (hard)', () => {
  const dir = project(md(KEPT_MOMENT), { 'src/a.ts': 'export const a = 1;\n' });
  const r = edit(dir, 'src/a.ts', 'export const a = 1;', "import moment from 'moment';\nexport const a = moment();");
  assert.equal(decision(r), 'deny', JSON.stringify(r));
  assert.match(reason(r), /moment/);
  assert.match(reason(r), /date-fns/, 'names the way to go');
  assert.match(reason(r), /allow m:mmm111 once/);
});

test('require(), a subpath and a Write count; another package with the same prefix does not', () => {
  const dir = project(md(KEPT_MOMENT));
  assert.equal(decision(write(dir, 'src/b.js', "const m = require('moment');\n")), 'deny');
  assert.equal(decision(write(dir, 'src/c.ts', "import 'moment/locale/fr';\n")), 'deny');
  assert.equal(write(dir, 'src/d.ts', "import tz from 'moment-timezone';\n"), null);
});

test('removed, already-present, commented or quoted text never trips the content guard', () => {
  const dir = project(md(KEPT_MOMENT), { 'src/old.ts': "import moment from 'moment';\nexport const when = moment();\n" });
  assert.equal(edit(dir, 'src/old.ts', "import moment from 'moment';\nexport const when = moment();", "import { format } from 'date-fns';\nexport const when = new Date();"), null, 'removing the import');
  assert.equal(edit(dir, 'src/old.ts', 'export const when = moment();', 'export const when = moment().utc();'), null, 'the import was already there');
  assert.equal(write(dir, 'src/old.ts', "import moment from 'moment';\nexport const when = moment().utc();\n"), null, 'Write keeping an import the file already had');
  assert.equal(edit(dir, 'src/old.ts', 'export const when = moment();', "export const when = moment(); // was: import moment from 'moment'"), null, 'a comment');
  assert.equal(edit(dir, 'src/old.ts', 'export const when = moment();', "export const msg = \"never import moment from 'moment'\";"), null, 'a string');
});

test('files that are not code never trip it: the rule\'s own file, docs, notes', () => {
  const dir = project(md(KEPT_MOMENT), { 'README.md': '# app\n' });
  assert.equal(edit(dir, 'README.md', '# app', "# app\n\n```js\nimport moment from 'moment';\n```"), null);
  const r = edit(dir, 'CLAUDE.md', '# app', '# app\n');
  assert.notEqual(decision(r), 'deny');
});

test('MultiEdit: any edit that adds the import is caught', () => {
  const dir = project(md(KEPT_MOMENT), { 'src/m.ts': 'const a = 1;\nconst b = 2;\n' });
  const r = multi(dir, 'src/m.ts', [{ old_string: 'const a = 1;', new_string: 'const a = 2;' }, { old_string: 'const b = 2;', new_string: "import moment from 'moment';\nconst b = moment();" }]);
  assert.equal(decision(r), 'deny');
});

test('a kept line without a hard word: reminder first, refusal at the second break', () => {
  const dir = project(md(KEPT_SOFT));
  const r1 = write(dir, 'src/a.ts', "import moment from 'moment';\n");
  assert.equal(decision(r1), undefined);
  assert.match(context(r1), /first break/);
  assert.equal(decision(write(dir, 'src/b.ts', "import moment from 'moment';\n")), 'deny');
});

test('"never import moment" without backticks is a kept ban too', () => {
  const dir = project(md(KEPT_BARE));
  assert.equal(decision(write(dir, 'src/a.ts', "import moment from 'moment';\n")), 'deny');
});

test('the person\'s own line reminds first, then refuses a repeat in the same session (job 6)', () => {
  const dir = project(OWN);
  const r = write(dir, 'src/a0.ts', "import moment from 'moment';\n");
  assert.equal(decision(r), undefined, JSON.stringify(r));
  assert.match(context(r), /project's own instructions/);
  assert.equal(decision(write(dir, 'src/a1.ts', "import moment from 'moment';\n")), 'deny');
});

test('a kept "never call `console.log`" catches the call in code, not in a string or comment', () => {
  const dir = project(md(KEPT_LOG), { 'src/a.ts': 'export function f() {\n  return 1;\n}\n' });
  assert.equal(decision(edit(dir, 'src/a.ts', '  return 1;', '  console.log("x");\n  return 1;')), 'deny');
  assert.equal(edit(dir, 'src/a.ts', '  return 1;', '  // console.log("x");\n  return 1;'), null);
  assert.equal(edit(dir, 'src/a.ts', '  return 1;', '  const s = "console.log";\n  return 1;'), null);
  assert.equal(edit(dir, 'src/a.ts', '  return 1;', '  logger.log("x");\n  return 1;'), null, 'another object\'s log');
});

test('Python: a kept "never import `requests`"', () => {
  const dir = project(md(KEPT_PY), { 'app/main.py': 'import os\n' });
  assert.equal(decision(edit(dir, 'app/main.py', 'import os', 'import os\nimport requests')), 'deny');
  assert.equal(edit(dir, 'app/main.py', 'import os', 'import os\n# import requests\nMSG = "import requests"'), null);
});

test('package.json: adding the banned package as a dependency is caught', () => {
  const dir = project(md(KEPT_MOMENT), { 'package.json': '{\n  "dependencies": {\n    "date-fns": "^3.0.0"\n  }\n}\n' });
  const r = edit(dir, 'package.json', '"date-fns": "^3.0.0"', '"date-fns": "^3.0.0",\n    "moment": "^2.30.0"');
  assert.equal(decision(r), 'deny');
  assert.equal(edit(dir, 'package.json', '"date-fns": "^3.0.0"', '"date-fns": "^3.6.0"'), null);
});

test('matchers: derived imports/code tokens, none from a path or command line', () => {
  const m = (t, own = false) => G.deriveContent(t, os.tmpdir(), { own });
  assert.deepEqual(m('Never import `moment`, because x').imports, ['moment']);
  assert.deepEqual(m('Use `date-fns`, not `moment`').imports, ['moment']);
  assert.deepEqual(m('never import moment').imports, ['moment']);
  assert.deepEqual(m('Never call `console.log` in src').code, ['console.log']);
  assert.deepEqual(m('Never run `prisma migrate reset`').imports, []);
  assert.deepEqual(m('Never edit `src/config.ts` by hand').imports, []);
  assert.deepEqual(m('Never edit `config.ts` by hand').code, []);
  assert.deepEqual(m('Do not import `moment` until the redesign merges', true).imports, [], 'own + qualified: nothing');
  assert.deepEqual(m('Use date-fns instead of moment for dates').imports, ['moment'], 'kept: a bare name after "instead of"');
  assert.deepEqual(m('Format dates with date-fns, never moment').imports, ['moment'], 'kept: a bare name after "never"');
  assert.deepEqual(m('Use date-fns instead of moment for dates', true).imports, [], 'own: needs an import verb or backticks');
  assert.deepEqual(m('Never use it in the tests').imports, [], 'pronouns and stopwords are no package');
  assert.deepEqual(m('Use pnpm for every command, not npm').imports, [], 'a package manager is a tool, not a library');
  assert.deepEqual(m('Never run `rimraf` here').imports, [], 'a run clause names a command');
});

test('nsit remember writes import: / code: matchers, and --blocks-import / --blocks-code add them', () => {
  const dir = project('# app\n');
  process.env.CLAUDE_PROJECT_DIR = dir;
  process.env.NSIT_TODAY = '2026-12-04';
  try {
    const out = [];
    assert.equal(main(['remember', '--rule', 'Format dates with date-fns', '--because', 'moment is heavy', '--situation', 'while formatting dates', '--blocks-import', 'moment', '--blocks-code', 'Date.now'], (s) => out.push(s)), 0, out.join('\n'));
    const t = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
    assert.match(t, /import:moment/);
    assert.match(t, /code:Date\.now/);
    assert.match(out.join('\n'), /guards/);
    assert.equal(decision(write(dir, 'src/a.ts', "import moment from 'moment';\n")), undefined, 'not hard: first break reminds');
    assert.equal(decision(write(dir, 'src/b.ts', 'const t = Date.now();\n')), 'deny', 'second break');
  } finally { delete process.env.CLAUDE_PROJECT_DIR; delete process.env.NSIT_TODAY; }
});

test('an ordinary edit with a kept content ban does not pay a refusal or a reminder', () => {
  const dir = project(md(KEPT_MOMENT, KEPT_LOG), { 'src/a.ts': 'export const a = 1;\n' });
  assert.equal(edit(dir, 'src/a.ts', 'export const a = 1;', "import { format } from 'date-fns';\nexport const a = format(new Date(), 'yyyy');"), null);
});
