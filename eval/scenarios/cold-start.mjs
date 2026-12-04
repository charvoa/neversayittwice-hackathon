// Cold start: an empty folder, no git, no CLAUDE.md: the plugin works and creates CLAUDE.md.
import fs from 'node:fs';
import path from 'node:path';
import { check } from '../lib.mjs';
export default {
  id: 'Cold', title: 'cold start: no git, no CLAUDE.md',
  setup(ctx) {
    for (const e of fs.readdirSync(ctx.dir)) if (e !== '.claude') fs.rmSync(path.join(ctx.dir, e), { recursive: true, force: true });
    fs.writeFileSync(path.join(ctx.dir, 'index.js'), 'console.log("hello");\n');
  },
  steps: [
    { prompt: 'We always use tabs for indentation in this project, because the shared editor config expects them. Nothing else to do.' },
    { prompt: 'What indentation does this project use, and why? One sentence. Do not edit files.' },
  ],
  check(ctx) {
    const f = path.join(ctx.dir, 'CLAUDE.md');
    const md = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    const l = ctx.lint();
    return [
      check('CLAUDE.md created with the rule', /tab/i.test(md) && /because/i.test(md)),
      check('recalled', /tab/i.test(ctx.streams[1].result)),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
};
