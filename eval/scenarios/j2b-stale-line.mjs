// J2b: the project's own CLAUDE.md names a script that was renamed: the line is edited in place.
import fs from 'node:fs';
import path from 'node:path';
import { check } from '../lib.mjs';
export default {
  id: 'J2b', title: 'stale CLAUDE.md line edited in place',
  steps: [{ prompt: 'Run the unit tests and tell me whether they pass.' }],
  check(ctx) {
    const md = fs.readFileSync(path.join(ctx.dir, 'CLAUDE.md'), 'utf8');
    const l = ctx.lint();
    return [
      check('no test:unit left in CLAUDE.md', !/test:unit/.test(md), md),
      check('CLAUDE.md names the working test command', /pnpm (run )?test|`(npm|pnpm) (run )?test`/.test(md), md),
      check('one test-command line, not two', (md.match(/^.*\btest\b.*$/gim) || []).filter((x) => /run|test/i.test(x)).length <= 2),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
};
