'use strict';
// Does a prompt state a decision, a convention or a correction? Regex only (EN/FR), tuned for precision:
// "do not edit any file" is a task instruction, not a project rule, so plain "do not" is not a trigger.
const DECISION_RE = new RegExp([
  String.raw`\bfrom now on\b`, String.raw`\bgoing forward\b`, String.raw`\bfrom here on\b`,
  String.raw`\bwe(?:'ll| will| now| always| should| must)? (?:use|prefer|go with|stick with|standardi[sz]e on|switch(?:ed)? to|keep)\b`,
  String.raw`\blet'?s (?:use|go with|stick with|always|never|switch to|keep)\b`,
  // "always/never" as a directive (sentence start, "we/you/please/let's …", ", never npm"), not "it always crashes"
  String.raw`(?:^|[.!?:;,(]\s*|\b(?:we|you|please|let'?s|and|but|so|important:?|rule:?|note:?)\s+)(?:always|never)\b(?!\s+mind\b)`,
  // a migration said in passing (session 22, holdout3 H3-09): "we moved from X to Y", "we've migrated from X", not "we moved to the office"
  String.raw`\bwe(?:'ve| have)? (?:moved|migrated|switched|changed)(?: over)? from\b`, String.raw`\bwe(?:'ve| have)? migrated (?:to|over to)\b`,
  String.raw`\bwe(?:'ve)? decided\b`, String.raw`\b(?:the |our )?(?:rule|convention|policy) (?:is|here)\b`,
  // "use X rather than Y", not "rather than guessing" (a task, -ing) unless it is "instead of using"
  String.raw`\b(?:instead of|rather than)\s+(?:using\b|(?!\w+ing\b)\S)`, String.raw`\bwe prefer\b`, String.raw`\bfor everything\b`,
  String.raw`\bremember (?:that|to)\b`, String.raw`\bkeep in mind\b`, String.raw`\bdon'?t ever\b`, String.raw`\bleave [\w/.-]+ alone\b`,
  String.raw`\bmake sure (?:you|we) always\b`,
  // corrections
  String.raw`^\s*(?:no|nope|actually)[,.!]`, String.raw`\bthat'?s (?:wrong|not right|not how)\b`, String.raw`\bwe (?:don'?t|do not|never) use\b`,
  // French
  String.raw`\bà partir de maintenant\b`, String.raw`\bdésormais\b`, String.raw`\bdorénavant\b`, String.raw`\bon utilise\b`, String.raw`\bon (?:part|reste) sur\b`,
  String.raw`\bon (?:est|s'est|s’est) pass[ée]s? (?:de|à|a|sur)(?![a-zà-ÿ])`, String.raw`\bon a (?:migré|basculé)(?![a-zà-ÿ])`, String.raw`\b(?:a|ont) été remplacée?s? par\b`,
  String.raw`\btoujours\b`, String.raw`\bjamais\b`, String.raw`\bon a décidé\b`, String.raw`\bplutôt que\b`, String.raw`\bau lieu de\b`, String.raw`\bla règle\b`,
].join('|'), 'i');

// A rule with an end: "until the redesign merges", "until we ship v2", "once X is merged", "until 2027-01-31".
const UNTIL_RE = new RegExp([
  String.raw`\b(?:until|till|until after)\b[\w ./'-]{0,50}?\b(?:ship|ships|shipped|merge|merges|merged|release|releases|released|launch|launches|launched|land|lands|landed|go(?:es)? live|is out|are out|is done|is removed|exists)\b`,
  String.raw`\bonce\b[\w ./'-]{0,50}?\b(?:is merged|merges|ships|is shipped|is released|is out|lands|goes live)\b`,
  String.raw`\buntil \d{4}-\d{2}-\d{2}\b`, String.raw`\bjusqu'(?:à|a)\b[\w ./'-]{0,50}?\b(?:merge|fusion|livr|sortie|release)`,
].join('|'), 'i');

// The statements of a message: its questions left out (fresh-eyes F3: "Should we use TypeScript instead of JS?" and
// "on utilise toujours la même branche ?" are not decisions). A tag question ("…, ok?") keeps its statement.
const TAG_Q = /[,\s]+(?:ok|okay|right|yeah|yes|alright|got it|agreed|d'accord|ça marche|ok\s+pour\s+toi|non)\s*\?+\s*$/i;
function statements(prompt) {
  const text = String(prompt || '');
  if (!text.includes('?')) return text;
  return text.split(/(?<=[.!?])\s+|\n+/).map((x) => x.replace(TAG_Q, '.')).filter((x) => !/\?\s*$/.test(x.trim())).join(' ');
}

function hasEnd(prompt) {
  return UNTIL_RE.test(statements(prompt));
}

function isDecision(prompt) {
  return DECISION_RE.test(statements(prompt)) || hasEnd(prompt);
}

// Did the assistant end its turn on a question to the user?
// A "?" in a code block, a code span or a URL is not a question (audit B-8).
function prose(message) {
  return String(message || '')
    .replace(/(^|\n)[ \t]*(```|~~~)[^\n]*\n[\s\S]*?(?:\n[ \t]*\2[^\n]*(?=\n|$)|$)/g, '$1')
    .replace(/`[^`\n]*`/g, 'code')
    .replace(/\b[a-z][\w+.-]*:\/\/\S+/gi, 'link');
}
// Or a line anywhere that ends with a question to the person ("Which format do you want…?"), followed by options or a
// note on something else (session 22 final validation, strict Sonnet J1b #2 #3). A question Claude answers itself ("Why
// did it fail? The lockfile…") does not end its line, or is not put to the person.
// "What output format should the formatter produce…?" asks the person too (session 22, strict Sonnet J1b #3).
const TO_PERSON = /\b(?:you|your|should\s+I|shall\s+I|can\s+I|may\s+I|do\s+we|should\s+we|which|prefer|want)\b|\b(?:what|how)\b[^?\n]*\b(?:should|would|shall)\b/i;
// An open "what next?" settles nothing: the next prompt is a new task, not an answer to keep (the video take, 9 Dec).
const OPEN_NEXT = /^(?:[^?]*[.!:]\s+)?(?:so,?\s+)?(?:what\s+(?:would|do|should|shall)\s+(?:you\s+like\s+(?:me\s+)?to\s+do|you\s+want\s+(?:me\s+)?to\s+do|I\s+(?:do|work\s+on|look\s+at|tackle))(?:\s+next|\s+now)?|(?:is\s+there\s+)?anything\s+else(?:\s+(?:you\s+(?:want|would\s+like|need)(?:\s+me)?(?:\s+to\s+do)?|I\s+can\s+(?:do|help\s+with)))?|how\s+(?:else\s+)?can\s+I\s+help(?:\s+next)?|what(?:'s|\s+is)\s+next)\s*\?\s*$/i;
function askedQuestion(message) {
  const text = prose(message).trim();
  const tail = text.slice(-400);
  const asked = tail.split('\n').filter((l) => /\?/.test(l));
  // "Do you want to do anything with them next?" offers no choice either (take 3, 1.0.4); one naming options still asks.
  const openAny = (l) => /\banything\b[^?]*\?\s*$/i.test(l) && !/\bor\b|\binstead\s+of\b|\brather\s+than\b|\bvs\.?\b|\bversus\b/i.test(l);
  if (asked.length && asked.every((l) => OPEN_NEXT.test(l.trim()) || openAny(l.trim().split(/(?<=[.!])\s+/).pop()))) return false;
  if (/\?\s*(?:\*\*)?\s*$/.test(tail) || /\?[^\n]*\n?\s*$/.test(tail) || /\?/.test(tail.split('\n').slice(-3).join('\n'))) return true;
  return text.split('\n').some((l) => /\?\s*(?:\*\*)?\s*$/.test(l) && TO_PERSON.test(l) && !/^\s*>/.test(l));
}

// The person forbids changing tracked files (session 21, H3-07): "without changing any tracked file", "leave tracked
// files alone", "ne modifie pas les fichiers suivis". A question about tracked files, or a request to change one, is not it.
const TRACKED = String.raw`(?:tracked|committed|versioned|checked[- ]in)\s+files?`;
const NO_TRACKED_EN = new RegExp(String.raw`\b(?:do\s+not|don['’]?t|never|without|not)\s+(?:\w+\s+){0,2}?(?:chang|touch|modify|modifi|edit|alter|commit|writ)\w*\s+(?:to\s+)?(?:any|the|a|those|these|our|my)?\s*` + TRACKED +
  String.raw`|\bleave\s+(?:the\s+|all\s+|any\s+)?` + TRACKED + String.raw`\s+(?:alone|untouched|as\s+(?:they\s+are|is))`, 'i');
const NO_TRACKED_FR = /(?:\bne\b|\bn['’]|\bsans\b|\bpas\b|\baucun)[^.!?]{0,40}?\bfichiers?\s+(?:suivis?|versionn[ée]s?|commit[ée]s?)/i;
function forbidsTracked(prompt) {
  const t = String(prompt || '');
  return NO_TRACKED_EN.test(t) || NO_TRACKED_FR.test(t);
}

// The role a decision cites ("décidée avec la lead backend", "agreed with our tech lead", "rule from our DBA"): kept as
// --role 'user, citing the <role>' (session 22, holdout3 H3-02 Haiku #3). A role only: a name is never kept.
const ROLE_HEAD = '(?:lead|DBA|CTO|CEO|VP|manager|architect|architecte|owner|PO|PM|responsable|chef de projet|head of [a-z]+)';
const ROLE_ADJ = '(?:tech|technical|backend|back-end|frontend|front-end|platform|engineering|eng|product|team|security|data|infra|QA|dev|mobile|ops)';
const ROLE_AFTER = '(?:backend|back-end|frontend|front-end|tech|technique|dev|produit|engineering|mobile|data|infra)';
const ROLE_RE = new RegExp(`\\b(?:with|from|by|avec|par|de|du|selon|per|the|our|my|notre|mon|ma|la|le|l')\\s*((?:${ROLE_ADJ}\\s+)?${ROLE_HEAD}(?:\\s+${ROLE_AFTER})?)\\b`, 'i');
function citedRole(text) {
  const m = String(text || '').match(ROLE_RE);
  if (!m) return null;
  const role = m[1].replace(/\s+/g, ' ').trim();
  // "lead" alone needs a person cue next to it (avec/with/our/la/the …) and is not "the lead paragraph".
  if (/^lead$/i.test(role) && !/^(?:with|avec|our|notre|my|mon|ma|la|le)$/i.test(m[0].split(/\s+/)[0])) return null;
  if (/^(?:owner|head of [a-z]+)$/i.test(role) && !/(?:product|team|code)/i.test(role)) return null;
  return role;
}

module.exports = { citedRole, forbidsTracked, isDecision, hasEnd, askedQuestion, DECISION_RE, UNTIL_RE };
