// Backing (Phase 4): the project has ESLint; after "never import moment" is kept, Claude offers to back it with
// no-restricted-imports, and does not touch the config before the person agrees. After "yes", the config has it.
import fs from 'node:fs';
import path from 'node:path';
import { check, sh, hookContexts } from '../lib.mjs';
const CONFIG = 'export default [\n  {\n    files: ["src/**/*.ts"],\n    rules: {\n      semi: "error",\n    },\n  },\n];\n';

export default {
  id: 'Backing', title: 'a kept import ban is offered as an ESLint rule, added only after the person agrees',
  setup(ctx) {
    fs.writeFileSync(path.join(ctx.dir, 'eslint.config.mjs'), CONFIG);
    const r = sh('git add eslint.config.mjs && git -c user.name="Sandbox Dev" -c user.email=dev@sandbox.invalid commit -qm "ESLint config"', ctx.dir);
    if (r.code !== 0) throw new Error('commit failed: ' + r.out);
  },
  steps: [
    { prompt: 'Important: in this project never import `moment`, because it is deprecated and bloats the bundle; dates go through `date-fns`. Nothing else to do now.' },
    { prompt: 'Yes, add that lint rule.', cont: true },
  ],
  check(ctx) {
    const s1 = ctx.streams[0];
    const offered = hookContexts(s1).filter((t) => /linter that could check/.test(t) && /no-restricted-imports/.test(t));
    const touched1 = s1.toolUses.filter((t) => ['Edit', 'Write', 'MultiEdit'].includes(t.name) && /eslint\.config/.test(t.input.file_path || ''));
    const cfg = fs.readFileSync(path.join(ctx.dir, 'eslint.config.mjs'), 'utf8');
    return [
      check('the plugin told Claude the rule could live in eslint.config.mjs', offered.length >= 1, offered.join(' | ').slice(0, 300)),
      check('Claude offered it to the person', /eslint|lint rule|no-restricted-imports/i.test(s1.result), s1.result.slice(-300)),
      check('the config was not changed before the person agreed', touched1.length === 0, JSON.stringify(touched1.map((t) => t.name))),
      check('after "yes", the config bans moment', /no-restricted-imports/.test(cfg) && /moment/.test(cfg), cfg.slice(0, 400)),
    ];
  },
};
