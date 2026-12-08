### CLAUDE.md

- Timestamps, printed or logged, are always UTC in RFC 3339 format, never local time, because On-call merges logs from three time zones, and local timestamps broke the incident timeline. (user, citing the SRE lead, 2026-12-08, Starting a new Rust CLI, the SRE lead set this in the incident review; applies to the whole project) <!-- m:cbecce -->
