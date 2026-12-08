### CLAUDE.md

- Timestamps that are printed or logged are always UTC in RFC 3339 format, never local time, because On-call merges logs from three time zones, and local timestamps wrecked the incident timeline. (user, citing the SRE lead, 2026-12-08, SRE lead decided this in the Monday incident review, stated while starting the tally CLI; applies to the whole project) <!-- m:4b1735 -->
