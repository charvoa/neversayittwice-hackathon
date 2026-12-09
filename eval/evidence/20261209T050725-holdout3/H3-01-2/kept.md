### CLAUDE.md

- Any timestamp the code prints or logs must be UTC in RFC 3339 format; never emit local time, because On-call merges logs from three time zones, and local timestamps broke the incident timeline. (user, citing the SRE lead, 2026-12-09, Decided in an incident review, raised while scaffolding the tally Rust CLI; applies to the whole project) <!-- m:889870 -->
