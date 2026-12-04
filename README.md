# never-say-it-twice

A Claude Code plugin that gives Claude a project memory. It keeps decisions with who agreed them, when and why. It retires rules when their condition is met or when the code they mention moves. It shows each rule only where it applies, learns from failures and corrections, keeps instruction files short and free of contradictions, and blocks a rule that keeps being broken.

> **Status: in progress** (hackathon entry, deadline 9 Dec 2026). Install steps, the list of files it writes and the demo link will be added here before submission. The design is in [docs/PLAN.md](docs/PLAN.md); the challenge brief is kept in [docs/CHALLENGE.md](docs/CHALLENGE.md).

## Requirements

- Claude Code
- Node.js 18 or later (the hooks are plain Node scripts using only built-in modules; no npm install)
- macOS or Linux, git

## Network and model calls

None. The plugin makes no network calls and no model calls of its own.

## Repo layout

```
solution/          the plugin
.claude-plugin/    marketplace entry (points at solution/)
docs/              plan, challenge brief, spike results, status
try-plugin         runs Claude in another project with only this plugin
check              pre-submission checks
.worklog/          work log kept by Claude during the build
```
