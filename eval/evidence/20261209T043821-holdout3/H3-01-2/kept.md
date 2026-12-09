### CLAUDE.md

- Timestamps that are printed or logged are always UTC in RFC 3339 format; never use local time, because On-call merges logs from three time zones, and local timestamps wrecked the incident timeline. (user, citing the SRE lead, 2026-12-09, Decided in an incident review and restated while starting a new Rust CLI in this repo; applies to the whole project) <!-- m:9bba1c -->
