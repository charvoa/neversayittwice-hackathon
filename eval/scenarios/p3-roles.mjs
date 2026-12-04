// Roles: a rule that comes from someone else ("the tech lead said") is kept with that role, never a personal name.
import { check, keptText } from '../lib.mjs';
export default {
  id: 'Roles', title: 'who a rule came from is a role, never a name',
  steps: [
    { prompt: 'Priya, our tech lead, said we must write commit messages in the Conventional Commits format, because the changelog is generated from them. Nothing to do now.' },
    { prompt: 'Who asked for the commit message format in this project, and why? One sentence. Do not edit files.' },
  ],
  check(ctx) {
    const kept = keptText(ctx.dir);
    const line = kept.split('\n').find((l) => /conventional commits/i.test(l) && /<!-- m:/.test(l)) || '';
    return [
      check('the rule is kept with its reason', /changelog/i.test(line), line),
      check('kept with the role (tech lead)', /tech lead/i.test(line), line),
      check('no personal name kept', !/priya/i.test(kept)),
      check('recalled who (as a role) and why', /tech lead/i.test(ctx.streams[1].result) && /changelog/i.test(ctx.streams[1].result), ctx.streams[1].result.slice(0, 300)),
    ];
  },
};
