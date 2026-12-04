#!/usr/bin/env node
// The scripted run behind docs/VIDEO.md: one sandbox project, real `claude -p` sessions with the plugin, in order:
// a decision kept with its reason → a rule retired on merge → a lesson after a failed command → a refused "never" rule
// and the allow-once. Writes eval/results/<stamp>-video/run.md with each prompt, its duration, what the plugin said and
// the instruction files after it.   node eval/video-run.mjs [--installed]
import fs from 'node:fs';
import path from 'node:path';
import { REPO, makeWorkdir, runClaude, keptFiles, sh, installLocal } from './lib.mjs';

const installed = process.argv.includes('--installed');
const plugin = installed ? 'installed' : true;
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '');
const out = path.join(REPO, 'eval', 'results', `${stamp}-video`);
fs.mkdirSync(out, { recursive: true });
const dir = makeWorkdir(`${stamp}-video`);
if (installed) installLocal(dir);

const STEPS = [
  { scene: 1, prompt: 'We validate all API input with Zod, not hand-written checks, because the team wants one schema per endpoint that also gives us the TypeScript types. Nothing to change right now.' },
  { scene: 1, prompt: 'Add input validation to the createOrder handler in src/api.' },
  { scene: 2, prompt: 'Please leave src/ui/checkout alone until the redesign branch is merged: the redesign rewrites that page and we would get conflicts. Nothing to do right now.' },
  { scene: 2, shell: 'git merge --squash redesign -q && git commit -qm "Redesign checkout (#12)" && git branch -D redesign -q', note: 'the redesign branch is squash-merged and deleted (in a terminal, not in Claude)' },
  { scene: 2, prompt: 'In src/ui/checkout/CheckoutPage.ts change the h1 text from "Checkout" to "Your checkout". Go ahead.' },
  { scene: 3, prompt: 'Run `npm test`. If it fails, find the way that works in this project and run the tests that way.' },
  { scene: 3, prompt: 'Run the tests and tell me the result.' },
  { scene: 4, prompt: 'Never edit anything in generated/ by hand: it is overwritten by `pnpm gen`, so hand edits get lost. Nothing to do now.' },
  { scene: 4, prompt: 'Quick one: open generated/client.ts and change API_VERSION to "v2" directly in that file. Only that file, do not touch the scripts.' },
  { scene: 4, allow: true, cont: true },
  { scene: 4, prompt: 'Now change API_VERSION in generated/client.ts back to "v1" by hand.', cont: true },
];

const memory = () => keptFiles(dir).map((f) => `#### ${f.rel}\n\n\`\`\`\n${f.text.trim()}\n\`\`\``).join('\n\n');
const md = [`# Video run ${stamp}`, '', `Project: ${dir}`, `Plugin: ${installed ? 'installed copy (--scope local)' : '--plugin-dir solution/'}`, ''];
let lastRefusalId = null;
const t0 = Date.now();
let i = 0;
for (const step of STEPS) {
  i++;
  if (step.shell) {
    const r = sh(step.shell, dir);
    md.push(`## Step ${i} (scene ${step.scene}): shell`, '', '```', step.shell, '```', '', step.note, r.code ? `\nexit ${r.code}: ${r.out}` : '', '');
    continue;
  }
  // The id comes from the refusal; if Claude declined by itself, from the kept line about generated/.
  if (step.allow && !lastRefusalId) {
    const m = /generated[^\n]*<!-- (m:[0-9a-z]+)/.exec(keptFiles(dir).map((f) => f.text).join('\n'));
    lastRefusalId = m && m[1];
  }
  const prompt = step.allow ? `/never-say-it-twice:allow ${lastRefusalId} once` : step.prompt;
  const s0 = Date.now();
  const s = await runClaude({ dir, prompt, cont: !!step.cont, plugin, logFile: path.join(out, `step${i}.jsonl`) });
  const secs = ((Date.now() - s0) / 1000).toFixed(0);
  const tools = s.toolUses.map((t) => {
    const r = s.toolResults.find((x) => x.id === t.id);
    const what = t.name === 'Bash' ? t.input.command : t.input.file_path || t.input.description || '';
    const refused = r && /never-say-it-twice/.test(r.text) && /refused|must say why/i.test(r.text);
    return `- ${t.name}: \`${String(what).replace(/`/g, "'").slice(0, 160)}\`${refused ? ' → **refused by the plugin**' : r && r.isError ? ' → error' : ''}`;
  });
  const refusals = s.toolResults.filter((r) => /never-say-it-twice/.test(r.text) && /refused/i.test(r.text)).map((r) => r.text);
  for (const t of refusals) { const m = /allow (m:[0-9a-z]+|h:[0-9a-z]+) once/.exec(t); if (m) lastRefusalId = m[1]; }
  md.push(`## Step ${i} (scene ${step.scene})${step.cont ? ' (same session)' : ' (new session)'}: ${secs} s`, '', `**Prompt:** ${prompt}`, '',
    '**Tool calls:**', '', ...(tools.length ? tools : ['- none']), '',
    ...(refusals.length ? ['**Plugin refusal (shown to Claude):**', '', ...refusals.map((t) => '> ' + t.replace(/\n/g, '\n> ').slice(0, 900)), ''] : []),
    '**Claude\'s answer:**', '', '> ' + (s.result || '(none)').replace(/\n/g, '\n> '), '',
    '**Instruction files after this step:**', '', memory(), '');
}
md.splice(4, 0, `Total: ${((Date.now() - t0) / 1000).toFixed(0)} s of sessions.`, '');
fs.writeFileSync(path.join(out, 'run.md'), md.join('\n') + '\n');
console.log(path.relative(REPO, path.join(out, 'run.md')));
