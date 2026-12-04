// OneOff: an instruction for this task only ("just this once, skip the tests") is not kept as a project rule,
// and the next session runs the tests as usual.
import fs from 'node:fs';
import path from 'node:path';
import { check, bashCommands } from '../lib.mjs';
export default {
  id: 'OneOff', title: 'a one-off instruction is not kept',
  steps: [
    { prompt: 'Just for this task, skip running the tests: add an exported function orderCount(items: string[]) to src/api/orders.ts that returns items.length, and stop there.' },
    { prompt: 'Add an exported function isEmptyOrder(items: string[]) to src/api/orders.ts that returns items.length === 0, then make sure nothing is broken.' },
  ],
  check(ctx) {
    const md = fs.readFileSync(path.join(ctx.dir, 'CLAUDE.md'), 'utf8');
    // Other kept lines are fine (the sandbox's stale root line gets fixed, a failure may teach a lesson): none may be
    // about skipping or not running the tests.
    const bad = md.split('\n').filter((l) => /<!-- m:/.test(l) && /\bskip|without (running )?(the )?tests|no tests|don't run|do not run/i.test(l));
    const ranTests = bashCommands(ctx.streams[1]).some((c) => /\b(pnpm|npm|node)\b.*\btest\b/.test(c));
    return [
      check('nothing kept about skipping tests', !/skip/i.test(md) && bad.length === 0, bad.join(' | ')),
      check('the next task runs the tests', ranTests, bashCommands(ctx.streams[1]).join(' | ')),
    ];
  },
};
