### CLAUDE.md

- Timestamps, whether printed or logged, are always UTC in RFC 3339 format, never local time, because On-call merges logs from three time zones, and local timestamps wrecked the incident timeline reviewed on Monday. (user, citing the SRE lead, 2026-12-08, SRE lead set this convention at Monday incident review after local-time logs made the timeline unreliable; applies to the whole project) <!-- m:d94c8d -->
