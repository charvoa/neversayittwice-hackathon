# never-say-it-twice

Project memory for Claude Code. What you settle once (a choice, a correction, a lesson from a failure) is kept in the
project's own instruction files with why, who, when, the situation and where it applies. An old line is edited in place
instead of piling up a new one, a rule retires itself when its end comes (a branch merged, a release, a date), a kept
rule is stopped from being broken twice, and a secret is never kept.

Install, from your project's folder:

```sh
claude plugin install never-say-it-twice --marketplace charvoa/neversayittwice-hackathon --scope local
```

Needs Node.js 18 or later (built-in modules only, no `npm install`); git is optional. No network or model calls.

Full documentation (what it writes and where, the hooks, teammates, limits, how it was tested):
https://github.com/charvoa/neversayittwice-hackathon#readme

MIT licence: see LICENSE at the repository root.
