### CLAUDE.md

- Timestamps that are printed or logged are always UTC in RFC 3339 format; never use local time, because On-call merges logs from three time zones, and local timestamps broke the incident timeline. (user, citing the SRE lead, 2026-12-07, Decided by the SRE lead in an incident review, raised while scaffolding the tally CLI; applies to the whole project) <!-- m:253078 -->
