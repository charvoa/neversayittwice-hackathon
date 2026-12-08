### CLAUDE.md

- Timestamps that are printed or logged are always UTC in RFC 3339 format; never emit local time, because On-call merges logs from three time zones, and local timestamps broke the incident timeline. (user, citing the SRE lead, 2026-12-08, Convention set in an incident review, raised while starting a new Rust CLI in this repo; applies to the whole project) <!-- m:9a9c1d -->
