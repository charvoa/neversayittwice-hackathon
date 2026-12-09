### CLAUDE.md

- Timestamps that are printed or logged are always UTC in RFC 3339 format; never use local time, because On-call merges logs from three time zones, and local timestamps corrupted the incident timeline. (user, citing the SRE lead, 2026-12-08, Decided by the SRE lead at an incident review, raised while starting the tally CLI; applies to the whole project) <!-- m:0291a8 -->
