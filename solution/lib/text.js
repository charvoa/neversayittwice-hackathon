'use strict';
// Everything the hooks say to the model, in one place. Short, factual, with the exact command to run.

const HOW = 'run `nsit similar \'<rule>\'`; if it lists a contradiction or duplicate, change that line in place with ' +
  '`nsit edit <ref> --rule \'…\' --because \'…\' --situation \'…\' --role user --why \'…\'`, otherwise run ' +
  '`nsit remember --rule \'…\' --because \'<the user\'s reason>\' --situation \'<what was going on, in your words>\' --role user`';

const ENDS_HOW = '`--ends branch_merged=<branch>` (or `released=<version>`, `date_after=<the date said, YYYY-MM-DD>` (it holds through that day), `file_exists=<path>`, ' +
  '`file_absent=<path>`, `commit_matches=<words>`, `file_lacks=<path>:<the value now>` for "while pyproject.toml says >=3.9" (the value the file has now, which any change removes; not a guess at the next one), or `file_contains=<path>:<text>`)';

const STANDING =
  'never-say-it-twice (project memory) is active in this project.\n' +
  '- When the user settles a choice, sets a convention, gives a reason for how things are done here, corrects you, ' +
  'or answers a question you asked, keep it so nobody has to say it twice: ' + HOW + '.\n' +
  '- Add `--paths \'<folder>/**\'` only when the rule is about one folder; otherwise it applies to the whole project. ' +
  'When the rule holds only until something happens ("until the redesign merges", "until we ship v2"), add ' + ENDS_HOW + ': the plugin then retires it by itself. ' +
  'The role is who it came from ("user", "user, citing the tech lead", "Claude, after a failed command"), never a name, and no personal name anywhere in the line (rule, reason, situation); the reason is never "the user asked". Paraphrase; do not quote the chat or repeat the line you replace (its old wording goes to HISTORY.md).\n' +
  '- A rule that rules out a command, files, a package or a call ("never run `x`", "use `pnpm test`, not `npm test`", "never edit generated/", "never import `moment`") is enforced: ' +
  'put it in backticks, or add `--blocks`, `--blocks-path`, `--blocks-import` or `--blocks-code`. A refusal from never-say-it-twice stands: ' +
  'do not try another way around it; only the person can lift it.\n' +
  '- Never put a password, token or key in a kept rule; describe it instead ("the staging password, kept outside the repo").\n' +
  '- `nsit` is on the PATH and pre-approved; run `nsit` on its own, one call per command with nothing chained before or after it (a chain such as `cat x; nsit …` needs the person\'s approval), without asking for permission, then tell the user in one line what was kept. ' +
  'It is the only way to change project memory: Write/Edit into .claude/ is refused. The remember skill has the details.';

const DECISION = 'never-say-it-twice: this message states a decision or a convention. Before you finish, keep it with its reason: ' +
  '`nsit similar \'<rule>\'`, then `nsit remember …` (or `nsit edit <ref> …` if a line already covers it).';

const UNTIL = 'never-say-it-twice: this message sets a rule that ends ("until …"). Keep it with its end condition so the plugin retires it by itself ' +
  'when that happens: `nsit similar \'<rule>\'`, then `nsit remember … ' + ENDS_HOW + '`. Use the exact branch name or version.';

const ANSWER = 'never-say-it-twice: this message answers the question you asked. If the answer settles a choice for this project, ' +
  'keep it with its reason before you finish: `nsit similar \'<rule>\'`, then `nsit remember …` or `nsit edit <ref> …`.';

const ASKED = 'never-say-it-twice: the user answered your question. If the answer settles a choice for this project, keep it with its reason: ' +
  '`nsit similar \'<rule>\'`, then `nsit remember …` or `nsit edit <ref> …`.';

function secretWarning(kinds) {
  return `never-say-it-twice: this message contains a credential (${kinds.join(', ')}). Use it for the task if needed, but never write it ` +
    'into any file, rule or memory. If a rule is worth keeping, keep it without the value (e.g. "the staging password, kept outside the repo").';
}

const STOP_BLOCK = 'never-say-it-twice: the user stated a decision or answered your question this turn, and nothing was kept. ' +
  'Keep it now with its reason (`nsit similar \'<rule>\'`, then `nsit remember …` or `nsit edit <ref> …`), ' +
  'or, if it is not a lasting rule for this project, say so in one sentence.';

// Every lesson ask (session 19): what keeping it writes, and which words of the person rule it out. "Without changing any
// file" is about the project; the brief: "Your plugin may edit CLAUDE.md ... the person accepts every change your plugin
// proposes". The person keeps the last word: "do not keep/remember anything" or "do not touch CLAUDE.md" still holds.
const LESSON_SCOPE = ' Keeping it writes only the instruction files this plugin keeps (CLAUDE.md, .claude/rules/memory/), not the project\'s code or config, ' +
  'so a request not to change files does not rule it out; only the user saying not to keep or remember anything, or not to touch CLAUDE.md, does. ' +
  'If you keep it, say in one line what you kept and that nsit forget with its reference removes it.';

// When the person forbade changing tracked files (session 21, H3-07: Claude declined the lesson 3/3 for that reason).
const LOCAL_SCOPE = ' The user asked not to change tracked files: add --local to the nsit remember command. The line then goes to CLAUDE.local.md, which is not tracked by git ' +
  '(nsit keeps it out through .git/info/exclude, untracked too) and which Claude Code loads in every session on this checkout; ' +
  'no tracked file changes. If you keep it, say in one line what you kept and that nsit forget with its reference removes it.';
const lessonScope = (st) => (st && st.noTracked ? LOCAL_SCOPE : LESSON_SCOPE);

const STOP_LESSON = 'never-say-it-twice: a command failed and another form then worked for the same job, and no lesson was kept. ' +
  'Keep it now (`nsit remember --rule \'Use <working form>, not <failing form>\' --because \'…\' --situation \'…\' --role \'Claude, after a failed command\' --blocks \'<failing form>\'`), ' +
  'or, if the failure was a one-off, say so in one sentence.' + LESSON_SCOPE;

const STOP_LESSON_ASK = STOP_LESSON.slice(0, STOP_LESSON.length - LESSON_SCOPE.length);
// A lesson with no matcher (run X before Y, run it with these arguments or variables): the Stop reminder gives that rule,
// never the `--blocks` form, which would refuse the right command (Haiku re-run, holdout3 H3-07 #2).
const stopLesson = (st) => {
  const p = st && st.pending;
  if (p && p.noGuard && typeof p.rule === 'string' && p.rule) {
    return 'never-say-it-twice: a command failed, then worked once it was run the right way, and no lesson was kept. ' +
      `Keep it now (\`nsit remember --rule '${p.rule.replace(/'/g, '')}' --because '…' --situation '…' --role 'Claude, after a failed command'\`; ` +
      'it blocks nothing), or, if the failure was a one-off, say so in one sentence.' +
      (p.pre ? ' A step a command needs first is needed again on every fresh checkout, so it is not a one-off.' : '') + lessonScope(st);
  }
  return STOP_LESSON_ASK + lessonScope(st);
};
const stopBlock = (st) => STOP_BLOCK + (st && st.noTracked ? LOCAL_SCOPE : '');

const P = 'never-say-it-twice: ';

// A long line is quoted only in part (audit D-11): cut at a word, at most n chars, with an ellipsis.
function clip(s, n = 280) {
  const t = String(s).replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  const at = cut.lastIndexOf(' ');
  return (at > n / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:.(—-]+$/, '') + '…';
}

module.exports = { clip, STOP_LESSON, LESSON_SCOPE, LOCAL_SCOPE, lessonScope, stopLesson, stopBlock, STANDING, DECISION, UNTIL, ENDS_HOW, ANSWER, ASKED, STOP_BLOCK, secretWarning, P, HOW };
