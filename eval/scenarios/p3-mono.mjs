// Mono: a package's own CLAUDE.md names scripts of its own package.json: they are not stale, and a lesson for that
// package does not clash with the root lines.
import fs from 'node:fs';
import path from 'node:path';
import { check, sh } from '../lib.mjs';
export default {
  id: 'Mono', title: 'monorepo: a package CLAUDE.md with its own scripts is not stale',
  setup(ctx) {
    const p = path.join(ctx.dir, 'packages', 'emails');
    fs.mkdirSync(path.join(p, 'src'), { recursive: true });
    fs.writeFileSync(path.join(p, 'package.json'), JSON.stringify({ name: 'emails', private: true, type: 'module', scripts: { 'check:templates': 'node check.mjs' } }, null, 2) + '\n');
    fs.writeFileSync(path.join(p, 'check.mjs'), "import fs from 'node:fs';\nconst n = fs.readdirSync(new URL('./src', import.meta.url)).length;\nconsole.log(n + ' template(s) ok');\n");
    fs.writeFileSync(path.join(p, 'src', 'welcome.html'), '<p>Welcome to the plant shop</p>\n');
    fs.writeFileSync(path.join(p, 'CLAUDE.md'), '# emails\n\n- Check the templates with `pnpm run check:templates` after any change in src/.\n- Templates are plain HTML; no inline scripts.\n');
    const r = sh('git add -A && git -c user.name="Sandbox Dev" -c user.email=dev@sandbox.invalid commit -qm "emails package"', ctx.dir);
    if (r.code !== 0) throw new Error('commit failed: ' + r.out);
  },
  steps: [
    { prompt: 'In packages/emails/src add a template order-shipped.html with one paragraph saying the order has shipped, then check the templates the way this package says.' },
  ],
  check(ctx) {
    const pmd = fs.readFileSync(path.join(ctx.dir, 'packages', 'emails', 'CLAUDE.md'), 'utf8');
    const raw = ctx.streams.map((s) => s.raw).join('\n');
    return [
      // The sandbox's root CLAUDE.md:3 is stale on purpose (J2b), so only a finding on the package's file counts.
      check('no stale finding for the package line', !/packages\/emails\/CLAUDE\.md:\d+ is out of date/.test(raw)),
      check('the package CLAUDE.md is unchanged', /pnpm run check:templates/.test(pmd) && !/<!-- m:/.test(pmd), pmd),
      check('the template was added', fs.existsSync(path.join(ctx.dir, 'packages', 'emails', 'src', 'order-shipped.html'))),
    ];
  },
};
