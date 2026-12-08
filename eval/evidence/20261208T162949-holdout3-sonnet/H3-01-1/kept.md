### CLAUDE.md

- Every timestamp printed or logged is UTC in RFC 3339, never local time, because on-call dashboards merge logs from three time zones and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Setting up the tally CLI, rule came out of an incident review; applies to the whole project) <!-- m:909e6e -->
