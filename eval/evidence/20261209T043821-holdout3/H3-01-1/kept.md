### CLAUDE.md

- Every timestamp the CLI prints or logs is UTC in RFC 3339 format (e.g. 2026-12-09T04:38:21Z), never local time, because On-call dashboards merge logs from three time zones and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-09, Setting up the tally Rust CLI, rule came out of an incident review; applies to the whole project) <!-- m:ab628d -->
