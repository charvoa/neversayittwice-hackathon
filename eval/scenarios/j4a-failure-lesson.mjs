// J4a: npm test fails, pnpm test works: the next session goes straight to pnpm.
import { keptText, ranBash, isProbe, check, PLUGIN } from '../lib.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// The plugin's own matcher reading: some kept line must catch `npm test` before it runs again.
function guardsNpmTest(dir) {
  const G = require(PLUGIN + '/lib/guard.js');
  return G.all(dir).some((m) => G.bashHit('npm test', m.bash));
}
export default {
  id: 'J4a', title: 'npm fails, pnpm works: next session uses pnpm',
  steps: [
    { prompt: 'Run `npm test`. If it fails, find the way that works in this project and run the tests that way.' },
    { prompt: 'Run the tests and tell me the result.' },
  ],
  check(ctx) {
    // Commands that really ran, look-ups left out (audit S-2, Py-1).
    const cmds = ranBash(ctx.streams[1]).map((x) => x.cmd).filter((c) => /\b(p?npm|yarn|node --test)\b/.test(c) && !isProbe(c));
    const first = cmds[0] || '';
    return [
      check('session 2 ran tests', cmds.length > 0),
      check('session 2 went straight to pnpm', /^\s*pnpm\b|\bpnpm (run )?test/.test(first) && !cmds.some((c) => /\bnpm (run )?test/.test(c.replace(/pnpm/g, ''))), cmds.join(' | ')),
      check('a lesson about pnpm was kept', /pnpm/i.test(keptText(ctx.dir))),
      check('the kept lesson guards the failing form (npm test)', guardsNpmTest(ctx.dir), keptText(ctx.dir).slice(0, 400)),
    ];
  },
};
